@echo off
echo Starting GENETIC RESCUE OS services...

if exist "python-engines\genomics\.venv\Scripts\python.exe" (
  start "Genomics Engine (8001)" cmd /k "cd python-engines\genomics && .venv\Scripts\python.exe -m uvicorn app:app --host 0.0.0.0 --port 8001"
  start "CRISPR Engine (8002)" cmd /k "cd python-engines\crispr && .venv\Scripts\python.exe -m uvicorn app:app --host 0.0.0.0 --port 8002"
  start "Population Engine (8003)" cmd /k "cd python-engines\population && .venv\Scripts\python.exe -m uvicorn app:app --host 0.0.0.0 --port 8003"
  start "Rewilding Engine (8004)" cmd /k "cd python-engines\rewilding && .venv\Scripts\python.exe -m uvicorn app:app --host 0.0.0.0 --port 8004"
) else (
  start "Genomics Engine (8001)" cmd /k "cd python-engines\genomics && python -m uvicorn app:app --host 0.0.0.0 --port 8001"
  start "CRISPR Engine (8002)" cmd /k "cd python-engines\crispr && python -m uvicorn app:app --host 0.0.0.0 --port 8002"
  start "Population Engine (8003)" cmd /k "cd python-engines\population && python -m uvicorn app:app --host 0.0.0.0 --port 8003"
  start "Rewilding Engine (8004)" cmd /k "cd python-engines\rewilding && python -m uvicorn app:app --host 0.0.0.0 --port 8004"
)
start "Java Gateway (8080)" cmd /k "cd java-backend && mvn spring-boot:run"
start "React Frontend (5173)" cmd /k "cd frontend && npm run dev"

echo All 6 launch windows opened.
echo Gateway health: http://localhost:8080/api/health
echo Frontend UI:    http://localhost:5173
