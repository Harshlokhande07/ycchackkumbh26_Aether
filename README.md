# GENETIC RESCUE OS

Comparative Genomics and Genetic Rescue OS for Endangered and Extinct Species.

## Architecture

```
React (Vite, TS, Tailwind, Recharts)  ──HTTP──▶  Spring Boot (API gateway)  ──HTTP──▶  FastAPI engines (4 services)
        :5173                                         :8080                              :8001 genomics
                                                                                         :8002 crispr
                                                                                         :8003 population
                                                                                         :8004 rewilding
```

## Prerequisites

- **Node.js** 20+
- **Java** 17+ (JDK) and **Maven** 3.9+
- **Python** 3.10+

## Quick Start

1. Copy `.env.example` to `.env` if overriding defaults.
2. Start all services:
   - **Windows:** `scripts\run_all.bat`
   - **Linux/macOS:** `./scripts/run_all.sh`
3. Verify gateway and engine health:
   - `GET http://localhost:8080/api/health`
   - Frontend: `http://localhost:5173`
