# GENETIC RESCUE OS — Live Demo Scenarios (`demo/`)

All inputs below are verified against the live stack (`http://localhost:5173` -> `http://localhost:8080` -> `127.0.0.1:8001–8004`).

---

## Demo 1 — Comparative Genomics (`/genomics`)
- **Purpose:** Demonstrate affine-gap Gotoh global alignment, SNP/indel detection, and codon annotation.
- **Input Files:** `demo/genomics_species_a.fasta` (`ATGGCTTATGAATAA`) & `demo/genomics_species_b.fasta` (`ATGGCCTATAAAGATAA`).
- **Expected Observable Behaviour:** Method `full`, alignment score `17`, identity `86.67%` (pairs) / `76.47%` (columns), `2` SNPs (`synonymous` + `nonsynonymous`), `1` `frameshift` insertion, 60-column alignment viewer, and 1-based variant table.
- **Limitations:** Pairwise global alignment only; no structural rearrangement modeling.

## Demo 2 — CRISPR Safety Designer (`/crispr`)
- **Purpose:** Demonstrate SpCas9 `NGG` PAM scanning, guide generation, off-target coordinate reporting, and honest `on_target_score: null`.
- **Input:** Target `ATGCATGCATGCATGCATGCAGG` (`demo/crispr_target.fasta`), Reference `demo/crispr_reference.fasta`.
- **Expected Observable Behaviour:** `1` PAM site, `1` guide (`guide_001`, `AGG`, `+`), `Reference Analysis: PERFORMED`, `Intended-Site Exclusion: INFERRED`, expandable off-target match `g1:A->r22:C` (`PAM incompatible`), and `on_target_score` shown as not implemented (`null`).
- **Limitations:** SpCas9 `NGG` only; Hamming-distance mismatches only (no indels/bulges); not experimental safety validation.

## Demo 3 — Population Genetic Rescue (`/population`)
- **Purpose:** Demonstrate seeded diploid pedigree simulation comparing Random Mating vs Genetic Rescue.
- **Input:** Founders `12`, Generations `50`, Replicates `20` (quick demo), Seed `42`, Rescue Generation `10`, Migrants `4`, Donor Diversity `0.6`.
- **Expected Observable Behaviour:** 4 Recharts trajectory charts (`Population Size`, `Observed Heterozygosity Ho`, `Pedigree Inbreeding F`, `Allelic Diversity`), 95% Wilson CI extinction probabilities, and Final Generation Comparison table.
- **Limitations:** Simplified unlinked biallelic model; not a species-specific demographic forecast.

## Demo 4 — Ecological Rewilding (`/rewilding`)
- **Purpose:** Demonstrate 7-factor habitat suitability scoring under `+2.5°C` warming on a seeded synthetic grid.
- **Input:** Region `Synthetic Alpine Corridor`, Warming `+2.5°C`, Grid `8 x 10`, Seed `42`.
- **Expected Observable Behaviour:** Visible `SYNTHETIC / SAMPLE DATA` badge, side-by-side Current vs `+2.5°C` CSS grid heatmaps, and 7-factor contribution chart/table.
- **Limitations:** Seeded synthetic grid (not satellite GIS or validated regional climate forecast).

## Demo 5 — Architecture, Health & Benchmark (`/` & `/benchmark`)
- **Purpose:** Demonstrate Gateway orchestration, `/api/health`, and measured latency on `/benchmark`.
- **Expected Observable Behaviour:** Overview shows all 4 engines `UP`, session stats & recent activity update from real runs, and `/benchmark` displays measured Java round-trip `execution_time_ms` for all 4 executed modules.
