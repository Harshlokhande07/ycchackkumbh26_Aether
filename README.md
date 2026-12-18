# GENETIC RESCUE OS

**Comparative Genomics and Genetic Rescue OS for Endangered and Extinct Species**  
*YCC Hackathon · Team Aether*

---

## 1. Architecture

```
React 18 Frontend (Vite + TS + Tailwind + Recharts)
        :5173
          │  HTTP (JSON, CORS)
          ▼
Java 17 Spring Boot 3.4 Gateway (Validation, Timeouts, Error Envelope, Benchmark)
        :8080
          ├──▶ :8001  FastAPI Genomics Engine      (Gotoh alignment, variants, codons)
          ├──▶ :8002  FastAPI CRISPR Engine        (SpCas9 NGG PAM, off-target screening)
          ├──▶ :8003  FastAPI Population Engine    (Diploid pedigree rescue, Wilson CI)
          └──▶ :8004  FastAPI Rewilding Engine     (7-factor suitability + synthetic grid)
```

- The React frontend communicates **only** with the Java gateway (`VITE_API_BASE_URL`, default `http://localhost:8080`).
- Java is the **only** caller of the 4 Python FastAPI services.

---

## 2. Team Ownership & Implementation Notes

| Module | Owner | Location | Implementation Status |
|---|---|---|---|
| Frontend, Java Gateway & Integration | **Harsh** | `frontend/`, `java-backend/` | Complete |
| Comparative Genomics (`:8001`) | Siddhi (slot) | `python-engines/genomics/` | Reference implementation (Harsh), transparent simplified model |
| CRISPR Safety Designer (`:8002`) | **Yash** | `python-engines/crispr/` | Integrated teammate module (`analyze_crispr`) |
| Population Genetic Rescue (`:8003`) | Ayush (slot) | `python-engines/population/` | Reference implementation (Harsh), transparent simplified model |
| Ecological Rewilding (`:8004`) | Janvi (slot) | `python-engines/rewilding/` | Reference implementation (Harsh), transparent simplified model |

---

## 3. Prerequisites (Windows / Linux / macOS)

- **Node.js** 20+ (verified on `v24.13.0`)
- **Java** 17+ JDK (verified on Temurin `17.0.21.1`) and **Maven** 3.9+ (verified on `3.9.16`)
- **Python** 3.10+ (verified on `3.14.2`)

---

## 4. Setup & Run Commands

### First-Time Setup (Windows PowerShell)
```powershell
# 1. Frontend dependencies
cd frontend
npm install
cd ..

# 2. Python virtual environments (one per engine)
foreach ($eng in @("genomics","crispr","population","rewilding")) {
  python -m venv "python-engines\$eng\.venv"
  & "python-engines\$eng\.venv\Scripts\python.exe" -m pip install -r "python-engines\$eng\requirements.txt"
}
```

### Start All 6 Services
- **Windows:** `scripts\run_all.bat`
- **Linux / macOS:** `./scripts/run_all.sh`

Endpoints:
- Frontend UI: `http://localhost:5173`
- Java Gateway Health: `http://localhost:8080/api/health`
- Benchmark Report: `http://localhost:8080/api/benchmark`

---

## 5. Testing & Smoke Verification

```powershell
# Frontend lint, typecheck, unit tests, and production build
cd frontend
npm run lint
npx tsc --noEmit
npm test
npm run build

# Java gateway JUnit 5 + @WebMvcTest + WireMock tests
cd ..\java-backend
mvn clean test

# Python engines (ruff + pytest per engine)
cd ..\python-engines\genomics   && .\.venv\Scripts\ruff.exe check . && .\.venv\Scripts\python.exe -m pytest -v
cd ..\crispr     && .\.venv\Scripts\ruff.exe check app.py tests/test_api.py tests/test_health.py && .\.venv\Scripts\python.exe -m pytest -q
cd ..\population && .\.venv\Scripts\ruff.exe check . && .\.venv\Scripts\python.exe -m pytest -v
cd ..\rewilding  && .\.venv\Scripts\ruff.exe check . && .\.venv\Scripts\python.exe -m pytest -v

# Full-stack live smoke test (run while all 6 services are up)
cd ..\..
python scripts\smoke_test.py
```

---

## 6. Standard API Envelope & Reproducibility

Every endpoint returns:
```json
{
  "status": "success",
  "module": "genomics | crispr | population | rewilding | benchmark",
  "execution_time_ms": 141,
  "data": {}
}
```
Errors return `status: "error"` with codes `INVALID_INPUT` (400), `ENGINE_ERROR` (502), `ENGINE_UNAVAILABLE` (503), `ENGINE_TIMEOUT` (504), or `INTERNAL_ERROR` (500).

- **Reproducibility:** Population and Rewilding accept an explicit integer `seed` (default `42`) and echo it in the response and `/api/benchmark`.

---

## 7. Scientific Limitations

- **Comparative Genomics:** Pairwise global affine-gap alignment only; does not model structural rearrangements; conserved regions do not establish functional gene status.
- **CRISPR Safety Designer:** SpCas9 `NGG` PAM only; `on_target_score` is `null` (not implemented); off-target search is limited to the supplied reference text and is not experimental validation.
- **Population Rescue:** Simplified unlinked biallelic model; not a survival prediction.
- **Ecological Rewilding:** Heuristic 7-factor scoring on a seeded synthetic grid; not a validated climate forecast or species release decision.

---

## 8. Troubleshooting

- **`Gateway unreachable` in browser:** Ensure `java-backend` is running on `:8080` and `CORS_ALLOWED_ORIGIN` matches `http://localhost:5173`.
- **`503 ENGINE_UNAVAILABLE`:** One of the 4 FastAPI engines (`:8001`–`:8004`) is not running; check `GET http://localhost:8080/api/health`.
- **Slow Population run:** Default 100 replicates takes ~13–18 s in pure Python stdlib; use 20-replicate quick mode in the UI for fast interactive exploration.
