"""Reference Population Genetics & Rescue engine (Harsh), transparent simplified model."""

import random
import time
from typing import Any

from metrics import percentile, wilson_interval
from models import PopulationRequest
from simulator import _make_individual, run_single_replicate


def _aggregate_scenario(
    trajectories: list[list[dict[str, Any]]],
    extinct_flags: list[bool],
    generations: int,
    threshold: int,
) -> dict[str, Any]:
    replicates = len(trajectories)
    generation_data: list[dict[str, Any]] = []

    for g in range(generations + 1):
        ns = sorted(float(traj[g]["n"]) for traj in trajectories)
        hos = [float(traj[g]["ho"]) for traj in trajectories]
        hes = [float(traj[g]["he"]) for traj in trajectories]
        fs = [float(traj[g]["f"]) for traj in trajectories]
        fis = [float(traj[g]["f_is"]) for traj in trajectories]
        ads = [float(traj[g]["allelic_diversity"]) for traj in trajectories]
        segs = [float(traj[g]["segregating_loci"]) for traj in trajectories]
        ext_count = sum(1 for traj in trajectories if traj[g]["extinct"])

        mean_n = sum(ns) / replicates
        mean_ho = sum(hos) / replicates
        mean_he = sum(hes) / replicates
        mean_f = sum(fs) / replicates
        mean_fis = sum(fis) / replicates
        mean_ad = sum(ads) / replicates
        mean_seg = sum(segs) / replicates

        # Variance Ne estimator from delta-F relative to previous generation (when F increases)
        ne_est: float | None = None
        if g > 0:
            prev_f = float(generation_data[g - 1]["f"])
            delta_f = mean_f - prev_f
            if delta_f > 1e-6 and prev_f < 0.99:
                ne_est = round((1.0 - prev_f) / (2.0 * delta_f), 2)
            elif mean_n > 0:
                ne_est = round(mean_n, 2)
        elif mean_n > 0:
            ne_est = round(mean_n, 2)

        generation_data.append(
            {
                "generation": g,
                "n": round(mean_n, 2),
                "n_p5": round(percentile(ns, 5.0), 2),
                "n_p95": round(percentile(ns, 95.0), 2),
                "ho": round(mean_ho, 4),
                "he": round(mean_he, 4),
                "f": round(mean_f, 4),
                "f_is": round(mean_fis, 4),
                "allelic_diversity": round(mean_ad, 4),
                "segregating_loci": round(mean_seg, 2),
                "ne": ne_est,
                "extinct_fraction": round(ext_count / replicates, 4),
            }
        )

    extinct_total = sum(1 for flag in extinct_flags if flag)
    ext_val, ci_lo, ci_hi = wilson_interval(extinct_total, replicates)
    final_row = generation_data[-1]

    return {
        "generation_data": generation_data,
        "final": final_row,
        "extinction_probability": {
            "value": ext_val,
            "ci_low": ci_lo,
            "ci_high": ci_hi,
            "extinct_replicates": extinct_total,
            "replicates": replicates,
            "threshold": threshold,
            "method": "95% Wilson score interval",
        },
        # Backward-compatible flat arrays for existing chart consumers
        "heterozygosity": [row["ho"] for row in generation_data],
        "inbreeding_F": [row["f"] for row in generation_data],
        "population_size": [row["n"] for row in generation_data],
    }


def run_population_simulation(config: dict[str, Any]) -> dict[str, Any]:
    """Run paired random-mating vs genetic-rescue stochastic simulations."""
    start_ns = time.perf_counter_ns()
    req = PopulationRequest(**config)

    master_rng = random.Random(req.seed)

    rm_trajs: list[list[dict[str, Any]]] = []
    rm_ext: list[bool] = []
    gr_trajs: list[list[dict[str, Any]]] = []
    gr_ext: list[bool] = []

    for rep in range(req.replicates):
        rep_seed = master_rng.randrange(0, 2**31)
        init_rng = random.Random(rep_seed)

        if req.initial_allele_freq_mode == "fixed":
            init_freqs = [0.5] * req.loci
        else:
            init_freqs = [init_rng.uniform(0.15, 0.85) for _ in range(req.loci)]

        founders_h1: list[int] = []
        founders_h2: list[int] = []
        for _ in range(req.founders):
            h1, h2 = _make_individual(init_rng, init_freqs)
            founders_h1.append(h1)
            founders_h2.append(h2)

        # Identical post-founder RNG seeds so both scenarios share baseline stochasticity
        traj_rm, ext_rm = run_single_replicate(
            rng=random.Random(rep_seed + 1_000_003 + rep),
            founders_h1=founders_h1,
            founders_h2=founders_h2,
            generations=req.generations,
            loci=req.loci,
            carrying_capacity=req.carrying_capacity,
            mean_offspring_per_pair=req.mean_offspring_per_pair,
            lethal_equivalents=req.lethal_equivalents,
            quasi_extinction_threshold=req.quasi_extinction_threshold,
            rescue_enabled=False,
            rescue_generation=req.rescue.generation,
            rescue_migrants=0,
            donor_diversity=0.0,
            migrants_reproduce=True,
        )
        rm_trajs.append(traj_rm)
        rm_ext.append(ext_rm)

        traj_gr, ext_gr = run_single_replicate(
            rng=random.Random(rep_seed + 1_000_003 + rep),
            founders_h1=founders_h1,
            founders_h2=founders_h2,
            generations=req.generations,
            loci=req.loci,
            carrying_capacity=req.carrying_capacity,
            mean_offspring_per_pair=req.mean_offspring_per_pair,
            lethal_equivalents=req.lethal_equivalents,
            quasi_extinction_threshold=req.quasi_extinction_threshold,
            rescue_enabled=True,
            rescue_generation=req.rescue.generation,
            rescue_migrants=req.rescue.migrants,
            donor_diversity=req.rescue.donor_diversity,
            migrants_reproduce=req.rescue.migrants_reproduce,
        )
        gr_trajs.append(traj_gr)
        gr_ext.append(ext_gr)

    rm_out = _aggregate_scenario(
        rm_trajs, rm_ext, req.generations, req.quasi_extinction_threshold
    )
    gr_out = _aggregate_scenario(
        gr_trajs, gr_ext, req.generations, req.quasi_extinction_threshold
    )

    rm_fin = rm_out["final"]
    gr_fin = gr_out["final"]
    rm_ep = rm_out["extinction_probability"]["value"]
    gr_ep = gr_out["extinction_probability"]["value"]

    comparison = [
        {
            "metric": "Final Population Size (N)",
            "random_mating": rm_fin["n"],
            "genetic_rescue": gr_fin["n"],
            "difference": round(gr_fin["n"] - rm_fin["n"], 2),
        },
        {
            "metric": "Observed Heterozygosity (Ho)",
            "random_mating": rm_fin["ho"],
            "genetic_rescue": gr_fin["ho"],
            "difference": round(gr_fin["ho"] - rm_fin["ho"], 4),
        },
        {
            "metric": "Expected Heterozygosity (He)",
            "random_mating": rm_fin["he"],
            "genetic_rescue": gr_fin["he"],
            "difference": round(gr_fin["he"] - rm_fin["he"], 4),
        },
        {
            "metric": "Pedigree Inbreeding (F)",
            "random_mating": rm_fin["f"],
            "genetic_rescue": gr_fin["f"],
            "difference": round(gr_fin["f"] - rm_fin["f"], 4),
        },
        {
            "metric": "Allelic Diversity (alleles/locus)",
            "random_mating": rm_fin["allelic_diversity"],
            "genetic_rescue": gr_fin["allelic_diversity"],
            "difference": round(gr_fin["allelic_diversity"] - rm_fin["allelic_diversity"], 4),
        },
        {
            "metric": "Quasi-Extinction Probability",
            "random_mating": rm_ep,
            "genetic_rescue": gr_ep,
            "difference": round(gr_ep - rm_ep, 4),
        },
    ]

    summary_text = (
        f"Over {req.replicates} replicates ({req.founders} founders, {req.generations} generations, "
        f"{req.loci} loci, seed {req.seed}), mean final Ho was {rm_fin['ho']} under random mating "
        f"vs {gr_fin['ho']} with genetic rescue at generation {req.rescue.generation} "
        f"({req.rescue.migrants} migrants, donor diversity {req.rescue.donor_diversity}); "
        f"quasi-extinction probability was {rm_ep} vs {gr_ep}."
    )

    engine_time_ms = round((time.perf_counter_ns() - start_ns) / 1_000_000.0, 3)

    return {
        "provenance": "simulated",
        "reference_implementation": "Reference implementation (Harsh), transparent simplified model.",
        "seed": req.seed,
        "founders": req.founders,
        "generations": req.generations,
        "replicates": req.replicates,
        "parameters": req.model_dump(),
        "random_mating": rm_out,
        "genetic_rescue": gr_out,
        "comparison": comparison,
        "summary": {
            "narrative": summary_text,
            "final_ho_random_mating": rm_fin["ho"],
            "final_ho_genetic_rescue": gr_fin["ho"],
            "final_f_random_mating": rm_fin["f"],
            "final_f_genetic_rescue": gr_fin["f"],
        },
        "assumptions": [
            f"Diploid biallelic unlinked loci ({req.loci}); Mendelian segregation.",
            f"Exact pedigree-derived Wright's inbreeding F_i; survival = exp(-{req.lethal_equivalents} * F_i).",
            f"Founders and migrants are initially unrelated (F = 0); carrying capacity K = {req.carrying_capacity}.",
            f"Quasi-extinction threshold N < {req.quasi_extinction_threshold}.",
        ],
        "limitations": [
            "Simplified unlinked biallelic model; does not model epistasis, linkage, or age structure.",
            "Simplified simulation; not a survival prediction.",
            "Reference implementation (Harsh), transparent simplified model.",
        ],
        "engine_time_ms": engine_time_ms,
    }
