# GENETIC RESCUE OS — Slice 3 Implementation Prompt
## Ecological Rewilding P0: Python Habitat Suitability Engine, Java Gateway, Frontend Heatmaps

**Project:** GENETIC RESCUE OS  
**Team:** Aether  
**Branch:** `main`  
**Current verified baseline commit:** `47cf5e8`  
**Task:** Implement Slice 3 — Ecological Rewilding P0  
**Role:** Senior Full-Stack Engineer, Scientific Modelling Engineer, and QA/Integration Lead

---

## 1. Mission

Implement the Ecological Rewilding P0 module end-to-end in the existing repository.

The completed workflow must allow a user to enter environmental and habitat parameters, run a transparent habitat-suitability analysis, view a seeded synthetic habitat grid as a heatmap, and compare current conditions against a **+2.5°C warming scenario**.

Work directly in the existing repository and preserve its established architecture, API response envelope, visual design system, testing conventions, and coding standards.

Do not merely write a plan. Inspect the actual code, implement the feature, run the tests and live end-to-end checks, fix reproducible defects, and report exactly what was and was not verified.

## 2. Mandatory repository and Git safety

1. Inspect the repository structure, current branch, working tree, and latest commit before editing.
2. Confirm the current baseline includes Slice 2 commit `47cf5e8` or a later descendant.
3. Do not overwrite or discard uncommitted user changes.
4. Do not reset, force-push, amend unrelated commits, or rewrite Git history.
5. Keep changes scoped to Slice 3 unless a small integration fix is necessary.
6. Before committing, inspect `git diff`, `git status`, and the staged diff.
7. Commit with a clear message such as:
   `feat: implement ecological rewilding p0`
8. Push only if the repository's existing workflow and credentials permit it. Never claim a push succeeded unless the command output confirms it.

## 3. Preserve the existing architecture

The request flow must remain:

`React Frontend (:5173) → Java Spring Boot Gateway (:8080) → Python FastAPI Rewilding Engine (:8004)`

Rules:

- The frontend must call Java only.
- Java must call the Python Rewilding engine.
- Python performs the scientific scoring and synthetic-grid generation.
- Do not introduce a database, authentication system, chatbot, or unnecessary framework.
- Preserve the common success/error response envelope already used by the other modules.
- Preserve existing Genomics, CRISPR, and completed Population functionality. Do not rewrite them.

### Existing technology stack

**Frontend**
- React 18
- Vite 5.4
- TypeScript strict mode; `any` is prohibited
- Tailwind CSS 3.4
- Recharts where appropriate
- React Router DOM 6
- Vitest and React Testing Library

**Java**
- Java 17
- Spring Boot 3.4.0
- Maven
- Bean Validation
- RestClient
- JUnit 5, WebMvcTest, and WireMock where appropriate

**Python**
- Python 3.14
- FastAPI
- Uvicorn
- Pydantic 2
- pytest
- HTTPX
- Ruff

## 4. Phase 0 — Audit before implementation

Inspect these areas before changing code:

- `python-engines/rewilding/`
- `java-backend/src/main/java/com/geneticrescue/`
- `java-backend/src/test/`
- `frontend/src/types/`
- `frontend/src/pages/RewildingPage.tsx`
- Existing shared components, API client, loading/error/empty states, and design tokens
- Existing Population implementation and its request/response conventions
- Existing README and run scripts, if relevant

Identify the existing stub and document its input/output contract. Reuse existing patterns instead of creating parallel abstractions.

Run the existing Rewilding tests and relevant baseline checks before editing. Record the actual results.

## 5. Python Rewilding Engine — real P0 implementation

Replace the current Rewilding stub with a deterministic, transparent habitat-suitability model.

Create or update appropriately:

- `python-engines/rewilding/habitat_model.py`
- `python-engines/rewilding/dataset.py`
- `python-engines/rewilding/rewilding.py`
- `python-engines/rewilding/app.py`
- `python-engines/rewilding/tests/`

Follow the existing package structure if it differs; do not create duplicate modules just to match these names.

### 5.1 Input factors

Support the following environmental factors:

1. Temperature
2. Precipitation
3. Vegetation
4. Water availability
5. Habitat area
6. Habitat fragmentation
7. Human disturbance

Use clear, documented units and valid ranges. Validate all inputs with Pydantic and return useful 422 validation errors for invalid values.

Thresholds must not be presented as scientifically validated species-specific thresholds unless the user supplies validated species data. If no such data exists, use configurable **illustrative assumptions** and disclose them in the API output and UI.

### 5.2 Scoring model

Implement a transparent factor-scoring model:

- Normalize each factor to a documented 0–100 suitability score.
- Apply configurable weights.
- Calculate each factor's weighted contribution.
- Calculate an overall habitat suitability score from 0–100.
- Ensure weights are validated and normalized or require them to sum to a documented total.
- Explain whether higher or lower raw values are favourable for each factor.
- Handle boundary values, missing values, and invalid values explicitly.
- Avoid hidden arbitrary penalties or unexplained constants.

The response must expose enough information for a reviewer to reproduce the overall score:

- Raw input value and unit
- Normalized score
- Weight
- Weighted contribution
- Overall score
- Model assumptions and limitations

Do not describe a heuristic factor-scoring model as a validated ecological prediction model.

### 5.3 Current vs +2.5°C scenario

Provide a current-condition result and a warming scenario with temperature increased by exactly **2.5°C**.

Rules:

- Apply the +2.5°C change to temperature only.
- Keep precipitation, vegetation, water, area, fragmentation, and human disturbance unchanged unless the user explicitly supplies scenario-specific values.
- Clearly label unchanged factors as held constant assumptions.
- Do not arbitrarily penalize every factor because of warming.
- Show the score difference and whether suitability increased, decreased, or stayed the same.
- Explain that the scenario is a simplified sensitivity analysis, not a climate forecast.

### 5.4 Seeded synthetic habitat grid

Generate a deterministic synthetic `rows × cols` grid using a supplied seed.

Requirements:

- Validate row and column bounds to prevent excessive memory or compute use.
- Same inputs + same seed must produce the same grid and scores.
- Different seeds should normally produce different synthetic grids.
- Each cell must have a suitability score from 0–100 and a documented category, for example:
  - 0–39: Low
  - 40–69: Moderate
  - 70–100: High
- Document the category boundaries and make them consistent throughout the API and UI.
- Generate current and warming-scenario grids using a consistent underlying synthetic layout so that users can compare the same cells.
- Grid values must be derived from the model factors and documented variation, not random decorative numbers.
- Never imply the grid represents a real geographic location.

Every synthetic dataset and result must be prominently identified as:

`SYNTHETIC / SAMPLE DATA`

Include provenance metadata, seed, dimensions, and model version in the response.

### 5.5 API contract

Maintain the standard project response envelope.

Success:

```json
{
  "status": "success",
  "module": "rewilding",
  "execution_time_ms": 123,
  "data": {
    "provenance": "synthetic",
    "model_version": "1.0",
    "assumptions": [],
    "current": {},
    "warming_2_5c": {},
    "comparison": {},
    "grid": {}
  }
}
```

This is a structural example only. Design a complete typed schema with meaningful fields; do not return empty objects.

Errors must use the established project envelope and error codes:

- `INVALID_INPUT` — 400
- `ENGINE_ERROR` — 502
- `ENGINE_UNAVAILABLE` — 503
- `ENGINE_TIMEOUT` — 504
- `INTERNAL_ERROR` — 500

Do not leak stack traces or internal secrets in user-facing errors.

## 6. Python tests — required

Add tests for at least:

1. Valid request returns a complete result.
2. Each factor's normalization and directionality.
3. Weighted contributions sum correctly to the overall score, within documented floating-point tolerance.
4. Weight validation and normalization.
5. Scores always remain within 0–100.
6. Exact +2.5°C temperature scenario change.
7. Other factors remain unchanged in the warming scenario.
8. Current and warming grids share the same underlying cell layout.
9. Same seed produces identical output.
10. Different seeds produce different synthetic output.
11. Grid dimension validation and upper bounds.
12. Invalid input returns HTTP 422.
13. Output provenance is `synthetic` and assumptions are present.
14. Edge cases: minimum/maximum inputs and boundary category values.

Run:

```bash
cd python-engines/rewilding
ruff check .
pytest -v
```

Fix all reproducible failures and Ruff issues.

## 7. Java Gateway integration

Extend the existing Java gateway for Rewilding.

Inspect existing `RewildingRequest`, controller, `GatewayService`/`EngineClient`, configuration, and test patterns before editing.

Requirements:

- Add all necessary request fields and Bean Validation constraints.
- Keep Java DTO names and JSON fields aligned with Python's Pydantic contract.
- Route requests to the existing Rewilding engine on port `8004`.
- Preserve configured timeout and environment-variable override patterns.
- Forward the Python result without silently dropping meaningful fields.
- Preserve standard response/error mapping and execution-time reporting.
- Do not duplicate routing logic if a shared gateway service already exists.
- Keep error handling consistent with Population and other modules.

Add Java tests for:

- Valid request forwarding and successful response.
- Invalid request validation.
- Python 422 mapping.
- Engine unavailable mapping.
- Engine timeout mapping.
- Malformed or unexpected engine response handling, where supported by current patterns.
- Correct request payload fields and route.

Run:

```bash
cd java-backend
mvn clean test
```

Do not claim Java integration is verified unless the command completes successfully.

## 8. Frontend Rewilding experience

Upgrade the existing `frontend/src/pages/RewildingPage.tsx`; do not replace the overall design system.

### 8.1 UI requirements

Build a clear, professional, responsive page with:

- Page title and concise explanation
- Visible `SYNTHETIC / SAMPLE DATA` badge
- Input controls for all supported environmental factors
- Clear units and input ranges
- Weight configuration if supported by the backend
- Grid dimensions and deterministic seed controls
- Run analysis button
- Loading, error, retry, and empty states using existing shared components
- Current suitability score
- +2.5°C suitability score
- Score difference
- Per-factor score and weighted-contribution breakdown
- Assumptions and limitations section

Avoid dense forms and excessive decoration. Group related inputs logically and provide sensible defaults that are explicitly identified as illustrative.

### 8.2 Heatmaps

Render two side-by-side heatmaps:

1. Current conditions
2. +2.5°C warming scenario

Use accessible SVG or CSS grid cells; do not add a charting dependency just for the heatmap.

Requirements:

- Responsive layout: stack on small screens.
- Shared colour scale and category legend.
- Every cell has an accessible label/title with row, column, and score.
- Include visible numeric values when grid size permits; otherwise provide a clear cell detail interaction or accessible table.
- Do not rely on colour alone to communicate category.
- Provide an accessible table or equivalent textual representation of grid values.
- Keep the same cell positions between scenarios to support comparison.
- Do not make the heatmap look like a real map or imply real-world coordinates.

### 8.3 Comparison and recommendations

Provide a clear comparison of current vs warming scenario.

Add concise, model-derived recommendations only when they are traceable to factor scores. Examples may include:

- Investigate low water-suitability areas.
- Review high fragmentation scores.
- Prioritize field assessment of low-suitability cells.

Rules:

- Do not invent species-specific interventions.
- Do not claim that the model proves a habitat is safe or unsafe.
- Label recommendations as preliminary analysis prompts, not professional ecological advice.
- Explain that field observations and species-specific validation are required.

### 8.4 Frontend engineering requirements

- Strict TypeScript; no `any`.
- Use existing API client and shared error handling.
- Frontend calls only Java `:8080`.
- Add/update API types in `frontend/src/types/api.ts`.
- Avoid duplicate API clients or hardcoded Python engine URLs.
- Ensure controls are keyboard accessible.
- Handle loading, failure, empty, and successful states.
- Prevent stale responses from overwriting newer user requests if the existing API architecture supports cancellation.
- Keep components maintainable; extract small reusable components if that matches the repository conventions.

Add/update frontend tests for:

- Initial page and default values.
- Form validation.
- Successful API response rendering.
- Both heatmaps and legend.
- Warming comparison.
- Loading and error states.
- Retry behaviour.
- Synthetic provenance and assumptions display.
- Responsive/accessibility-relevant semantics where testable.

Run:

```bash
cd frontend
npm run lint
npx tsc --noEmit
npm test
npm run build
```

All must pass.

## 9. End-to-end verification

Start services using the repository's documented commands. Do not guess commands if scripts or README provide them.

Verify:

1. Python Rewilding health endpoint.
2. Python Rewilding analysis endpoint.
3. Java health endpoint reports Rewilding engine status correctly.
4. Java `POST /api/rewilding/simulate` returns the standard success envelope.
5. Response contains current and +2.5°C results.
6. Response includes synthetic provenance, seed, dimensions, and assumptions.
7. Same seed gives deterministic results.
8. Invalid input is rejected cleanly.
9. Benchmark endpoint records the Rewilding run if that is the established behaviour.
10. Frontend can execute the complete workflow through Java.

Use actual command output and response payloads as evidence. Redact secrets if any appear.

## 10. Performance and robustness

- Keep default grid dimensions small enough for a responsive interactive demo.
- Set strict maximum grid dimensions and total cell count.
- Avoid unnecessary nested computation.
- Keep the Python service within the existing Java Rewilding timeout.
- Validate numeric inputs against NaN/infinity where relevant.
- Ensure deterministic behaviour across runs for the same seed.
- Handle malformed requests and engine failures gracefully.
- Avoid mutable global state that could cause cross-request data leakage.

## 11. Documentation

Update the appropriate documentation with:

- Rewilding module purpose
- API endpoint and request example
- Factor definitions, units, normalization, and weights
- Synthetic grid generation and seed behaviour
- +2.5°C scenario assumptions
- Suitability category thresholds
- Model limitations and non-validation disclaimer
- Local run and test commands

Do not claim that synthetic data is real ecological or geographic data.

## 12. Final regression sweep

Run the complete project checks, not only Rewilding checks:

**Python**
- Genomics tests and Ruff
- CRISPR tests and Ruff
- Population tests and Ruff
- Rewilding tests and Ruff

**Java**
```bash
mvn clean test
```

**Frontend**
```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

Run available smoke tests and full-stack checks. Confirm that Genomics, CRISPR, and the completed Population module still work.

Do not alter or weaken existing tests merely to make the suite pass.

## 13. Browser visual verification

If a browser automation tool is available:

- Open the actual running frontend.
- Navigate to Rewilding.
- Run an analysis using default values.
- Verify both heatmaps render.
- Verify the +2.5°C comparison is visible.
- Test an invalid input and an API failure state if feasible.
- Inspect desktop and mobile-sized layouts.
- Capture evidence or clearly report what was checked.

If browser automation is unavailable or fails due to environment limitations, explicitly mark visual browser verification as **UNVERIFIED**. Do not pretend it was completed.

## 14. Git commit and push

Before committing:

```bash
git status
git diff --check
git diff
```

Review every changed file. Ensure no `.env`, credentials, generated caches, virtual environments, `node_modules`, build output, or unrelated files are accidentally staged.

Then commit with:

```bash
git add <only-intended-slice-3-files>
git commit -m "feat: implement ecological rewilding p0"
```

Push to `origin main` only if safe and authorized:

```bash
git push origin main
```

Report the exact resulting commit hash and actual push status.

## 15. Final report — mandatory format

At completion, provide a concise but evidence-based report containing:

1. **Summary:** what was implemented.
2. **Files created:** exact paths.
3. **Files modified:** exact paths.
4. **Scientific model:** equations/normalization/weights and assumptions.
5. **API contract:** request and response example.
6. **Tests:** exact commands and real pass/fail counts.
7. **Live E2E:** actual endpoint, status, timing, and representative output.
8. **Frontend visual verification:** VERIFIED or UNVERIFIED, with reason.
9. **Known limitations:** honest and specific.
10. **Git:** commit hash and push result.
11. **Next recommended slice:** Slice 4 P1 extras, after Slice 3 is genuinely complete.

Never write “100% bug-free” or claim all objectives are complete without evidence. Use:

**“No known reproducible critical/high-severity defects were found in the checks actually executed.”**

Only use that statement if the executed checks support it.

---

## Final instruction

Prioritize scientific transparency, correct integration, maintainable code, and a simple judge-ready interface. Build the real Rewilding P0 module end-to-end. Preserve existing working modules. Run the actual checks, fix reproducible defects, and clearly disclose anything that remains incomplete or unverified.
