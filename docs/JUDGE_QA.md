# Judge Q&A Cheat Sheet (30 Questions) — GENETIC RESCUE OS

1. **Why use both Java and Python?** Python runs our 4 isolated bioinformatics/simulation engines; Java Spring Boot (`:8080`) provides strict DTO/`@ValidFasta` validation, per-engine timeouts, normalized error envelopes, `/api/health`, and `/api/benchmark`.
2. **Why React with TypeScript strict?** Catches API envelope mismatches at compile time and renders interactive charts (`Recharts`), alignment viewers, and heatmaps cleanly.
3. **Why FastAPI?** Lightweight Python ASGI framework with Pydantic v2 validation and clean `/health` + `/analyze` or `/simulate` contracts.
4. **Does the frontend call Python directly?** No. React talks only to Java (`:8080`); Java is the sole caller of `:8001`–`:8004`.
5. **Do you use any external third-party or AI APIs?** No. All scientific computations run locally offline on our self-hosted services.
6. **Where does the DNA input come from?** From user-pasted sequences or uploaded `.fasta`/`.fa`/`.txt` files (plus `demo/` and `python-engines/crispr/examples/`).
7. **Is any scientific output hardcoded?** No. Changing any base, parameter, or seed recalculates outputs live.
8. **What is Gotoh alignment?** Global sequence alignment with separate gap-open and gap-extend penalties (affine gap model).
9. **Why affine gap penalty instead of linear?** Biological insertions/deletions often span multiple bases as a single event; affine penalties group contiguous gaps properly.
10. **What is a SNP?** A Single Nucleotide Polymorphism — a single-base substitution between Species A (reference) and Species B (query).
11. **How are insertions and deletions represented?** As 1-based Species A coordinates, left-normalized in homopolymer repeats.
12. **What is a PAM site?** Protospacer Adjacent Motif — the short DNA sequence (`NGG` for SpCas9) required for Cas9 binding and cleavage.
13. **Why SpCas9 `NGG`?** It is the standard canonical Cas9 PAM supported by Yash's CRISPR engine.
14. **Do you scan both DNA strands?** Yes, forward (`+`) and reverse-complement (`-`) strands are both scanned.
15. **What is Hamming distance in CRISPR off-target search?** The count of single-base mismatches across aligned 20-nt guide/target windows (without indels/bulges).
16. **Why is `on_target_score` `null`?** No predictive efficiency model is implemented in Yash's engine; we keep it `null` rather than fabricating a score.
17. **What does "Reference Analysis: NOT PERFORMED" mean?** When no reference FASTA is provided, off-target safety cannot be assessed — we never report it as "0 off-targets".
18. **What is Wright's inbreeding coefficient (`F`)?** The probability that two alleles at a locus in an individual are identical by descent, computed from exact pedigree kinship.
19. **What is observed heterozygosity (`Ho`)?** The proportion of heterozygous loci observed across individuals in the simulated diploid population.
20. **What is genetic rescue?** Introducing unrelated migrants from a donor population to reduce inbreeding depression and restore genetic diversity.
21. **Does genetic rescue always succeed in the simulator?** No — outcomes depend on migrant count, donor diversity, rescue generation, and stochastic drift.
22. **What is the Wilson confidence interval?** A statistically robust 95% confidence interval for binomial extinction probability that stays strictly within `[0, 1]` even at 0% or 100% extinction.
23. **How is reproducibility guaranteed?** Population and Rewilding accept an explicit integer `seed` (default `42`); identical inputs + seed produce identical results.
24. **What are the 7 factors in Rewilding?** Temperature, precipitation, vegetation, water availability, habitat area, fragmentation, and human disturbance.
25. **Why does Rewilding say `SYNTHETIC / SAMPLE DATA`?** Because `generate_synthetic_grid()` creates a seeded synthetic grid rather than real satellite GIS data.
26. **What happens if a Python engine crashes or stops?** Java's `@RestControllerAdvice` returns `503 ENGINE_UNAVAILABLE` and the React UI shows a clean error banner with a `Retry` button.
27. **What happens if an engine hangs?** Per-engine timeouts (`20s` Genomics/CRISPR, `60s` Population/Rewilding) trigger `504 ENGINE_TIMEOUT`.
28. **How are outputs verified?** Through `92` Python `pytest` tests, `16` Java JUnit 5/WireMock tests, `13` Vitest RTL tests, and `6` live `smoke_test.py` checks.
29. **What are the main scientific limitations?** Pairwise-only genomics, Hamming-only `NGG` CRISPR with no efficiency model, simplified biallelic population genetics, and synthetic-grid rewilding.
30. **Can this be extended with real datasets later?** Yes — users can already upload real NCBI/Ensembl FASTA files, and `EngineClient` / `dataset.py` are modular for future GIS/reference integrations.
