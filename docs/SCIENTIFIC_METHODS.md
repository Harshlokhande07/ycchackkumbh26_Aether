# Scientific Methods & Limitations — GENETIC RESCUE OS

## 1. Comparative Genomics (`python-engines/genomics/`, `:8001`)
- **Algorithm:** Pairwise global affine-gap alignment (**Gotoh** dynamic programming, with banded DP fallback for larger sequences), left-normalized 1-based SNP/indel calling relative to Species A, and standard genetic code codon annotation.
- **Inputs:** Species A (reference) & Species B (query) FASTA or raw DNA sequences (`U` normalized to `T`, `N` ambiguity supported).
- **Outputs:** Alignment score, identity % (aligned pairs and columns), aligned strings, 1-based variants (`SNP`, `insertion`, `deletion`) with `synonymous` / `nonsynonymous` / `nonsense` / `frameshift` / `in-frame indel` / `unknown` annotations.
- **Limitations:** Pairwise global alignment only; does not model structural rearrangements (inversions, translocations, duplications); sequence conservation does not establish functional gene status.

## 2. CRISPR Safety Designer (`python-engines/crispr/`, `:8002`)
- **Algorithm:** Yash's `analyze_crispr(sequence, reference_sequence=None, config=None)` scans forward and reverse-complement strands for **SpCas9 `NGG`** PAM sites, extracts 20-nt guides, computes GC%, flags homopolymers and low-complexity regions, and performs Hamming-distance off-target matching against plain DNA or multi-record reference FASTA.
- **Outputs:** PAM sites, candidate guides (`on_target_score` = `null`), scientific status (`Reference Analysis: PERFORMED / NOT PERFORMED`, `Intended-Site Exclusion`), and exact 1-based/0-based mismatch coordinates (`PAM-compatible` vs `PAM-incompatible`).
- **Limitations:** SpCas9 `NGG` PAM only; no on-target efficiency model implemented (`on_target_score: null`); Hamming-distance mismatches only (no DNA/RNA bulges); off-target screening covers only the supplied reference text and is not experimental safety validation.

## 3. Population Genetic Rescue (`python-engines/population/`, `:8003`)
- **Algorithm:** Seeded stochastic diploid pedigree simulation comparing **Random Mating** vs **Genetic Rescue** across generations and replicates, tracking exact **Wright's pedigree kinship/inbreeding (`F`)**, observed heterozygosity (`Ho`), allelic diversity, population size, and extinction probability with **95% Wilson score confidence intervals**.
- **Inputs:** `founders`, `generations`, `replicates`, `seed`, `rescue_generation`, `migrants`, `donor_diversity`.
- **Limitations:** Simplified unlinked biallelic model; not a species-specific demographic survival forecast.

## 4. Ecological Rewilding (`python-engines/rewilding/`, `:8004`)
- **Algorithm:** Heuristic **7-factor** habitat suitability model (temperature, precipitation, vegetation, water availability, habitat area, fragmentation, human disturbance) evaluated over a deterministic seeded synthetic spatial grid (`generate_synthetic_grid()`) comparing baseline vs configurable warming delta (e.g., `+2.5°C`).
- **Limitations:** Uses a seeded synthetic grid (always labeled `SYNTHETIC / SAMPLE DATA`), not real satellite imagery, GIS layers, or a validated regional climate forecast.
