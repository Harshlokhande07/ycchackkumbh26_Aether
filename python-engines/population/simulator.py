"""Pure-Python diploid biallelic genetic drift and pedigree kinship simulator."""

import bisect
import math
import random
from typing import Any

from metrics import compute_generation_stats


def _build_poisson_cdf(lam: float) -> list[float]:
    """Precompute cumulative Poisson probabilities for fast O(1)/O(log k) sampling."""
    if lam <= 0.0:
        return [1.0]
    p = math.exp(-lam)
    cdf = [p]
    k = 0
    while cdf[-1] < 0.999999:
        k += 1
        p *= lam / k
        cdf.append(cdf[-1] + p)
    return cdf


def _make_individual(rng: random.Random, freqs: list[float]) -> tuple[int, int]:
    h1 = 0
    h2 = 0
    for k, p in enumerate(freqs):
        if rng.random() < p:
            h1 |= 1 << k
        if rng.random() < p:
            h2 |= 1 << k
    return h1, h2


def _make_gamete(rng: random.Random, h1: int, h2: int, loci: int) -> int:
    mask = rng.getrandbits(loci)
    return (h1 & mask) | (h2 & ~mask)


def _resident_allele_freqs(hap1: list[int], hap2: list[int], loci: int) -> list[float]:
    n = len(hap1)
    if n == 0:
        return [0.5] * loci
    two_n = 2.0 * n
    freqs: list[float] = []
    for k in range(loci):
        c = 0
        for h1, h2 in zip(hap1, hap2, strict=True):
            c += ((h1 >> k) & 1) + ((h2 >> k) & 1)
        freqs.append(c / two_n)
    return freqs


def run_single_replicate(
    rng: random.Random,
    founders_h1: list[int],
    founders_h2: list[int],
    generations: int,
    loci: int,
    carrying_capacity: int,
    mean_offspring_per_pair: float,
    lethal_equivalents: float,
    quasi_extinction_threshold: int,
    rescue_enabled: bool,
    rescue_generation: int,
    rescue_migrants: int,
    donor_diversity: float,
    migrants_reproduce: bool,
) -> tuple[list[dict[str, Any]], bool]:
    """Simulate one replicate trajectory over 0..generations with exact pedigree kinship."""
    poisson_cdf = _build_poisson_cdf(mean_offspring_per_pair)
    n0 = len(founders_h1)
    hap1 = list(founders_h1)
    hap2 = list(founders_h2)
    f_list = [0.0] * n0
    repro_eligible = [True] * n0

    # Pairwise family kinship matrix + per-individual family index (100% exact Wright's F, O(pairs^2))
    fam_kinship: list[list[float]] = [[0.0] * n0 for _ in range(n0)]
    for i in range(n0):
        fam_kinship[i][i] = 0.5
    ind_fam = list(range(n0))

    trajectory: list[dict[str, Any]] = []
    extinct = n0 < quasi_extinction_threshold

    gen0_stats = compute_generation_stats(hap1, hap2, f_list, loci)
    gen0_stats["generation"] = 0
    gen0_stats["extinct"] = extinct
    trajectory.append(gen0_stats)

    for gen in range(1, generations + 1):
        if extinct or len(hap1) < 2:
            extinct = True
            trajectory.append(
                {
                    "generation": gen,
                    "n": 0,
                    "ho": 0.0,
                    "he": 0.0,
                    "f": 1.0,
                    "f_is": 0.0,
                    "allelic_diversity": 0.0,
                    "segregating_loci": 0,
                    "extinct": True,
                }
            )
            continue

        # Inject genetic rescue migrants at the configured generation
        if rescue_enabled and gen == rescue_generation and rescue_migrants > 0:
            res_freqs = _resident_allele_freqs(hap1, hap2, loci)
            donor_freqs = [
                p * (1.0 - donor_diversity) + (1.0 - p) * donor_diversity for p in res_freqs
            ]
            old_fams = len(fam_kinship)
            for row in fam_kinship:
                row.extend([0.0] * rescue_migrants)
            for m_idx in range(rescue_migrants):
                mh1, mh2 = _make_individual(rng, donor_freqs)
                hap1.append(mh1)
                hap2.append(mh2)
                f_list.append(0.0)
                repro_eligible.append(migrants_reproduce)
                ind_fam.append(old_fams + m_idx)
                new_row = [0.0] * (old_fams + rescue_migrants)
                new_row[old_fams + m_idx] = 0.5
                fam_kinship.append(new_row)

        eligible_indices = [idx for idx, ok in enumerate(repro_eligible) if ok]
        if len(eligible_indices) < 2:
            extinct = True
            hap1, hap2, f_list, fam_kinship, ind_fam, repro_eligible = [], [], [], [], [], []
            trajectory.append(
                {
                    "generation": gen,
                    "n": 0,
                    "ho": 0.0,
                    "he": 0.0,
                    "f": 1.0,
                    "f_is": 0.0,
                    "allelic_diversity": 0.0,
                    "segregating_loci": 0,
                    "extinct": True,
                }
            )
            continue

        # Random mating among eligible survivors
        rng.shuffle(eligible_indices)
        num_pairs = len(eligible_indices) // 2

        child_h1: list[int] = []
        child_h2: list[int] = []
        child_f: list[float] = []
        child_fam_ids: list[int] = []

        for pair_idx in range(num_pairs):
            p1 = eligible_indices[2 * pair_idx]
            p2 = eligible_indices[2 * pair_idx + 1]
            n_off = bisect.bisect_left(poisson_cdf, rng.random())
            inbred_f = fam_kinship[ind_fam[p1]][ind_fam[p2]]
            surv_prob = math.exp(-lethal_equivalents * inbred_f)
            for _ in range(n_off):
                if rng.random() < surv_prob:
                    g1 = _make_gamete(rng, hap1[p1], hap2[p1], loci)
                    g2 = _make_gamete(rng, hap1[p2], hap2[p2], loci)
                    child_h1.append(g1)
                    child_h2.append(g2)
                    child_f.append(inbred_f)
                    child_fam_ids.append(pair_idx)

        # Cap at carrying capacity via random culling
        if len(child_h1) > carrying_capacity:
            keep = rng.sample(range(len(child_h1)), carrying_capacity)
            child_h1 = [child_h1[i] for i in keep]
            child_h2 = [child_h2[i] for i in keep]
            child_f = [child_f[i] for i in keep]
            child_fam_ids = [child_fam_ids[i] for i in keep]

        nc = len(child_h1)
        if nc < quasi_extinction_threshold:
            extinct = True
            hap1, hap2, f_list, fam_kinship, ind_fam, repro_eligible = [], [], [], [], [], []
            trajectory.append(
                {
                    "generation": gen,
                    "n": 0,
                    "ho": 0.0,
                    "he": 0.0,
                    "f": 1.0,
                    "f_is": 0.0,
                    "allelic_diversity": 0.0,
                    "segregating_loci": 0,
                    "extinct": True,
                }
            )
            continue

        # Build exact next-generation family kinship matrix (size num_pairs x num_pairs)
        new_fam_kinship: list[list[float]] = [[0.0] * num_pairs for _ in range(num_pairs)]
        for fa in range(num_pairs):
            fp1 = ind_fam[eligible_indices[2 * fa]]
            fp2 = ind_fam[eligible_indices[2 * fa + 1]]
            row_p1 = fam_kinship[fp1]
            row_p2 = fam_kinship[fp2]
            # Self-kinship of a child in family fa is 0.5 * (1 + fam_kinship[fp1][fp2]),
            # whereas kinship between two distinct full-sibs in family fa is 0.25*(Phi[p1,p1]+2*Phi[p1,p2]+Phi[p2,p2]).
            # For parent-child pairing in next generation, distinct individuals p1 != p2 use full-sib kinship,
            # and same-individual selfing cannot occur (p1 != p2 in mating pairs).
            for fb in range(fa, num_pairs):
                fq1 = ind_fam[eligible_indices[2 * fb]]
                fq2 = ind_fam[eligible_indices[2 * fb + 1]]
                val = 0.25 * (row_p1[fq1] + row_p1[fq2] + row_p2[fq1] + row_p2[fq2])
                new_fam_kinship[fa][fb] = val
                new_fam_kinship[fb][fa] = val

        hap1 = child_h1
        hap2 = child_h2
        f_list = child_f
        fam_kinship = new_fam_kinship
        ind_fam = child_fam_ids
        repro_eligible = [True] * nc

        gen_stats = compute_generation_stats(hap1, hap2, f_list, loci)
        gen_stats["generation"] = gen
        gen_stats["extinct"] = False
        trajectory.append(gen_stats)

    return trajectory, extinct
