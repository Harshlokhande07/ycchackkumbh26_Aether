# GENETIC RESCUE OS

**Comparative Genomics and Genetic Rescue OS for Endangered and Extinct Species**  
*YCC Hackathon · Team Aether*

---

## 1. Problem Statement (PS)

Endangered and fragmented wildlife populations face a compounding crisis:
- **Loss of Genetic Diversity & Inbreeding Depression:** Small isolated populations rapidly lose heterozygosity and accumulate inbreeding (`F`), increasing extinction risk.
- **Fragmented Bioinformatics Tooling:** Conservation researchers currently juggle disconnected scripts for sequence alignment, CRISPR guide screening, population modeling, and habitat suitability—often with inconsistent coordinates, hidden assumptions, or unverified black-box predictions.
- **Climate-Driven Habitat Shifts:** Rising temperatures (`+2.5°C` scenarios) alter habitat suitability faster than isolated populations can adapt, requiring coordinated genetic rescue and rewilding planning.

---

## 2. Proposed Solution

**GENETIC RESCUE OS** is a unified, local-first, scientifically transparent conservation workbench that integrates **four real computational engines** behind a hardened **Java Spring Boot API Gateway** and an editorial **React + TypeScript** dashboard:

1. **Comparative Genomics Lab (`:8001`):** Pairwise global affine-gap (**Gotoh**) alignment between reference and query species, 1-based left-normalized SNP/indel calling, and codon-level (`synonymous` / `nonsynonymous` / `nonsense` / `frameshift`) annotation.
2. **CRISPR Safety Designer (`:8002` — Yash's integrated module):** Forward and reverse-complement **SpCas9 `NGG`** PAM scanning, 20-nt guide generation, GC% / homopolymer / low-complexity checks, Hamming-distance off-target mismatch coordinates, and honest `on_target_score: null` disclosure (no fabricated efficiency scores).
3. **Population Genetic Rescue Simulator (`:8003`):** Seeded diploid pedigree simulation comparing **Random Mating** vs **Genetic Rescue**, tracking Wright's pedigree inbreeding (`F`), observed heterozygosity (`Ho`), allelic diversity, population trajectories, and 95% Wilson CI extinction probability.
4. **Ecological Rewilding Planner (`:8004`):** Heuristic **7-factor** habitat suitability model (`temperature`, `precipitation`, `vegetation`, `water availability`, `habitat area`, `fragmentation`, `human disturbance`) comparing baseline vs warmed (`+2.5°C`) scenarios on a seeded synthetic grid (`SYNTHETIC / SAMPLE DATA`).
5. **System Health & Live Benchmark (`:8080`):** Real-time microservice health aggregation (`/api/health`) and measured gateway round-trip latency tracking (`/api/benchmark`).

---

## 3. Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend (`:5173`)** | React 18, TypeScript (strict), Vite 5, Tailwind CSS, Recharts, React Router DOM, Lucide React, ESLint, Vitest + React Testing Library |
| **API Gateway (`:8080`)** | Java 17, Spring Boot 3.4.0, Maven, Spring `RestClient`, Jakarta Bean Validation (`@ValidFasta`), `@RestControllerAdvice`, JUnit 5 + WireMock |
| **Scientific Engines (`:8001`–`:8004`)** | Python 3.14.2, FastAPI, Uvicorn, Pydantic v2, `pytest`, `ruff` (pure Python stdlib algorithms for deterministic, offline-capable execution) |

---

## 4. Full System Workflow & Architecture

```
React 18 Frontend (Vite + TS + Tailwind + Recharts) — :5173
        │  HTTP JSON (CORS, normalized error handling)
        ▼
Java 17 Spring Boot 3.4 Gateway (:8080)
  • Validates DTOs & FASTA inputs (@ValidFasta) before compute
  • Applies per-engine read timeouts (20s Genomics/CRISPR, 60s Population/Rewilding)
  • Wraps errors in standard envelope (400 / 502 / 503 / 504 / 500)
  • Measures round-trip execution_time_ms & records runs in BenchmarkService
        │
        ├──▶ :8001  FastAPI Genomics Engine      (Gotoh alignment, variants, codons)
        ├──▶ :8002  FastAPI CRISPR Engine        (SpCas9 NGG PAM, off-target screening)
        ├──▶ :8003  FastAPI Population Engine    (Diploid pedigree rescue, Wilson CI)
        └──▶ :8004  FastAPI Rewilding Engine     (7-factor suitability + synthetic grid)
```

### End-to-End Request Workflow
1. **User Input (`:5173`):** Researcher enters or uploads `.fasta`/`.fa`/`.txt` DNA sequences or simulation parameters (`seed=42` for reproducibility).
2. **Gateway Validation (`:8080`):** Spring Boot validates fields and FASTA format (`INVALID_INPUT` `400` on bad input) and routes strictly to the target Python engine.
3. **Scientific Computation (`:8001`–`:8004`):** The isolated FastAPI engine executes the deterministic/seeded algorithm locally (zero external third-party or AI API calls) and returns `{ status, module, execution_time_ms, data }`.
4. **Latency Recording & Visualization:** Java records actual round-trip latency in `/api/benchmark`, and React renders interactive alignment viewers, expandable mismatch tables, Recharts trajectories, and side-by-side habitat heatmaps.

---

## 5. Team Ownership & Implementation Notes

| Module | Owner | Location | Implementation Status |
|---|---|---|---|
| Frontend, Java Gateway & Integration | **Harsh** | `frontend/`, `java-backend/` | Complete |
| Comparative Genomics (`:8001`) | Siddhi (slot) | `python-engines/genomics/` | Reference implementation (Harsh), transparent simplified model |
| CRISPR Safety Designer (`:8002`) | **Yash** | `python-engines/crispr/` | Integrated teammate module (`analyze_crispr`) |
| Population Genetic Rescue (`:8003`) | Ayush (slot) | `python-engines/population/` | Reference implementation (Harsh), transparent simplified model |
| Ecological Rewilding (`:8004`) | Janvi (slot) | `python-engines/rewilding/` | Reference implementation (Harsh), transparent simplified model |

---

## 6. Setup, Run & Verification Commands

### Prerequisites
- **Node.js** 20+ (`v24.13.0` verified)
- **Java** 17+ JDK (`17.0.21.1` verified) & **Maven** 3.9+ (`3.9.16` verified)
- **Python** 3.10+ (`3.14.2` verified)

### First-Time Setup (Windows PowerShell)
```powershell
cd frontend
npm install
cd ..

foreach ($eng in @("genomics","crispr","population","rewilding")) {
  python -m venv "python-engines\$eng\.venv"
  & "python-engines\$eng\.venv\Scripts\python.exe" -m pip install -r "python-engines\$eng\requirements.txt"
}
```

### Start All 6 Services
- **Windows:** `scripts\run_all.bat`
- **Linux / macOS:** `./scripts/run_all.sh`
- **Frontend UI:** `http://localhost:5173` | **Health:** `http://localhost:8080/api/health` | **Benchmark:** `http://localhost:8080/api/benchmark`

### Testing & Smoke Verification
```powershell
# Frontend lint, typecheck, unit tests (13), and production build
cd frontend && npm run lint && npx tsc --noEmit && npm test && npm run build

# Java gateway JUnit 5 + @WebMvcTest + WireMock tests (16)
cd ..\java-backend && mvn clean verify

# Python engines (92 tests total: 10 + 67 + 7 + 8)
cd ..\python-engines\genomics   && .\.venv\Scripts\ruff.exe check . && .\.venv\Scripts\python.exe -m pytest -q
cd ..\crispr     && .\.venv\Scripts\ruff.exe check app.py tests/test_api.py tests/test_health.py && .\.venv\Scripts\python.exe -m pytest -q
cd ..\population && .\.venv\Scripts\ruff.exe check . && .\.venv\Scripts\python.exe -m pytest -q
cd ..\rewilding  && .\.venv\Scripts\ruff.exe check . && .\.venv\Scripts\python.exe -m pytest -q

# Live E2E smoke test across all 6 endpoints (while services are running)
cd ..\.. && python scripts\smoke_test.py
```

---

## 7. Scientific Limitations (Disclosed in UI)
- **Comparative Genomics:** Pairwise global affine-gap alignment only; does not model structural rearrangements; conserved regions do not prove functional gene status.
- **CRISPR Safety Designer:** SpCas9 `NGG` PAM only; `on_target_score` is `null` (no efficiency model implemented); Hamming-distance mismatches only (no indels/bulges); off-target search is limited to supplied reference text and is not experimental validation.
- **Population Rescue:** Simplified unlinked biallelic model; not a species-specific demographic survival prediction.
- **Ecological Rewilding:** Heuristic 7-factor scoring on a seeded synthetic grid (`SYNTHETIC / SAMPLE DATA`); not satellite GIS data or a validated regional climate forecast.

---

## 8. Future Scope
- **Real GIS & Climate Raster Integration:** Replace the synthetic habitat grid in Rewilding with GeoTIFF / WorldClim / satellite NDVI layers for real protected-area corridors.
- **Genome-Wide CRISPR Indexing & Efficiency Models:** Integrate FM-index / Bowtie-style genome-wide off-target search, bulge/indel scoring, and empirically calibrated on-target efficiency models.
- **Multi-Locus & Linkage-Aware Population Modeling:** Extend the diploid simulator to linked loci, deleterious recessive load, age-structured life tables, and carrying-capacity dynamics.
- **Multi-Species & Structural Genomics:** Add multi-sequence orthology alignment and structural variant (inversion/translocation) detection alongside optional NCBI/Ensembl FASTA import.
- **Cloud Containerization:** Package the 6 services with Docker Compose for one-command deployment on cloud platforms (Render/Railway/AWS) paired with Vercel for the frontend.
