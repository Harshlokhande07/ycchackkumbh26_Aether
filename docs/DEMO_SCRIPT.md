# GENETIC RESCUE OS — 5-Minute Hackathon Demo Script

## 0. Pre-Demo Checklist
1. Start all 6 services via `scripts\run_all.bat`.
2. Confirm `GET http://localhost:8080/api/health` shows `status: "UP"` and all 4 engines `UP`.
3. Open `http://localhost:5173/` in Chrome.

---

## 1. Overview Dashboard (0:00 – 0:45)
- **What to show:** Editorial conservation workspace, 4 module cards, live **System Health** card (`UP` across all 4 engines), and session summary tiles (`No runs yet` before first run).
- **Key talking point:** *"Frontend talks strictly to our Spring Boot 3 gateway on :8080, which orchestrates 4 isolated Python scientific microservices on :8001–:8004 with per-engine timeouts and normalized error envelopes."*

---

## 2. Module 1 — Comparative Genomics Lab (`/genomics`, 0:45 – 1:45)
- **Inputs to paste:**
  - Species A: `Mammuthus primigenius` | Species B: `Elephas maximus`
  - Sequence A: `ATGGCTTATGAATAA`
  - Sequence B: `ATGGCCTATAAAGATAA`
- **Click:** `Analyze Sequences`
- **Expected output:**
  - Method `full`, Alignment Score `17`, Identity `86.67%` (pairs) / `76.47%` (columns), 2 SNPs (`synonymous` + `nonsynonymous`), 1 `frameshift` insertion.
  - Point out the **60-column Alignment Viewer** with mismatch/gap highlighting and 1-based Species A left-normalized variant table.

---

## 3. Module 2 — CRISPR Safety Designer (`/crispr`, 1:45 – 2:45)
- **Inputs to paste:**
  - Target DNA Sequence: `ATGCATGCATGCATGCATGCAGG`
  - Reference FASTA:
    ```fasta
    >reference_1
    ATGCATGCATGCATGCATGCAGG
    ```
- **Click:** `Analyze CRISPR`
- **Expected output:**
  - Summary: `1` PAM site, `1` guide (`guide_001`, `AGG`, `+`), Scientific Status `Reference Analysis: PERFORMED`, `Intended-Site Exclusion: INFERRED`.
  - Expand `Off-Targets (1)` to show exact mismatch coordinate `g1:A->r22:C` (`PAM incompatible`) and note that `on_target_score` is honestly `null` (no fabricated score).

---

## 4. Module 3 — Genetic Rescue Simulator (`/population`, 2:45 – 3:45)
- **Inputs:** Founders `12`, Generations `50`, Replicates `20` (quick mode), Seed `42`, Rescue Generation `10`, Migrants `4`, Donor Diversity `0.6`.
- **Click:** `Run Simulation`
- **Expected output:**
  - 4 Recharts trajectories (`Population Size`, `Observed Heterozygosity Ho`, `Pedigree Inbreeding F`, `Allelic Diversity`) comparing **Random Mating** vs **Genetic Rescue**, plus 95% Wilson CI extinction probabilities and Final Generation Comparison table.
  - **Key talking point:** *"Inbreeding F is computed from exact Wright's pedigree kinship across families, and seed=42 makes every run 100% reproducible."*

---

## 5. Module 4 — Ecological Rewilding & Benchmark (`/rewilding` & `/benchmark`, 3:45 – 5:00)
- **Inputs:** Region `Synthetic Alpine Corridor`, Warming `+2.5°C`, Grid `8 x 10`, Seed `42`.
- **Click:** `Simulate +2.5°C`
- **Expected output:**
  - `SYNTHETIC / SAMPLE DATA` badge, side-by-side Current vs `+2.5°C` CSS grid heatmaps, factor-contribution chart/table, and preliminary analysis prompts.
- **Finish on `/benchmark`:** Show all 4 real runs aggregated in memory by Java's `BenchmarkService` with measured round-trip timings and scientific limitations.

---

## Fallback Plan (If an Engine Stops Live)
- Java's `@RestControllerAdvice` returns a clean `503 ENGINE_UNAVAILABLE` envelope and the React UI displays an inline error banner with a `Retry` button without crashing or showing stack traces.
