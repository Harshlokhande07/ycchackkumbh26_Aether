# Architecture — GENETIC RESCUE OS

## 1. High-Level Topology

```
React 18 Frontend (Vite + TS Strict + Tailwind + Recharts) :5173
        │  HTTP/JSON (CORS: http://localhost:5173)
        ▼
Java 17 Spring Boot 3.4 Gateway :8080
  ├── GET  /api/health              -> aggregates /health from :8001–:8004
  ├── POST /api/genomics/analyze    -> :8001/analyze   (read timeout: 20s)
  ├── POST /api/crispr/analyze      -> :8002/analyze   (read timeout: 20s)
  ├── POST /api/population/simulate -> :8003/simulate  (read timeout: 60s)
  ├── POST /api/rewilding/simulate  -> :8004/simulate  (read timeout: 60s)
  └── GET  /api/benchmark           -> in-memory BenchmarkService report
```

## 2. Layer Responsibilities
- **React Frontend (`frontend/`):** Renders the 6-route conservation UI (`Overview`, `Genomics Lab`, `CRISPR`, `Rescue Sim`, `Rewilding`, `Benchmark`), validates inputs client-side, tracks real session runs via `RunHistoryContext`, and communicates **exclusively** with `:8080`.
- **Java Spring Boot Gateway (`java-backend/`):**
  - **Validation:** Record DTOs with Jakarta Bean Validation and custom `@ValidFasta` (`FastaValidator.java`).
  - **Routing & Timeouts:** `EngineClient.java` uses Spring `RestClient` with per-engine connect/read timeouts configured in `application.yml`.
  - **Error Normalization:** `GlobalExceptionHandler` (`@RestControllerAdvice`) maps failures to `{ status: "error", error: { code, message } }` (`INVALID_INPUT` 400, `ENGINE_ERROR` 502, `ENGINE_UNAVAILABLE` 503, `ENGINE_TIMEOUT` 504, `INTERNAL_ERROR` 500) without exposing stack traces.
  - **Benchmarking:** `GatewayService` measures round-trip `execution_time_ms` and records each successful module call in thread-safe `BenchmarkService`.
- **Python FastAPI Microservices (`python-engines/`):** Four independent services using `common/envelope.py` to return `{ status, module, execution_time_ms, data }`.
