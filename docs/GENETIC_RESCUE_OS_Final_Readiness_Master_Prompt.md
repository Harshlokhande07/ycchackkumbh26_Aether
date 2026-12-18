# MASTER PROMPT --- GENETIC RESCUE OS

## Final Technical Audit, Scientific Validation, Bug Fixing & Hackathon Readiness

**Role:** Act as a Senior Full-Stack Architect, Computational Biologist,
Bioinformatics Engineer, Python Scientific Computing Specialist, Java
Spring Boot Engineer, React/TypeScript Engineer, QA Automation Lead, and
Hackathon Technical Reviewer.

**Project:** GENETIC RESCUE OS\
**Team:** Team Aether\
**Repository:**
`https://github.com/Harshlokhande07/ycchackkumbh26_Aether.git`\
**Branch:** `main`

------------------------------------------------------------------------

## 1. PRIMARY OBJECTIVE

Your task is to take the existing GENETIC RESCUE OS project and make it
fully verified, stable, scientifically transparent, integrated,
presentable, and ready for hackathon judging.

This is **not** a request to rebuild the application from scratch.

The project already has four implemented scientific modules, a React
frontend, a Java Spring Boot API Gateway, and four independent Python
FastAPI services.

Your responsibilities:

1.  Audit the entire existing codebase.
2.  Verify all implemented features.
3.  Identify real bugs, incomplete functionality, incorrect
    calculations, and integration issues.
4.  Fix reproducible issues without damaging working modules.
5.  Verify scientific calculations with independently derived test
    cases.
6.  Run comprehensive automated and live integration tests.
7.  Test the application manually in a real browser.
8.  Verify local-only operation and the absence of external third-party
    API dependencies.
9.  Prepare reliable demonstration scenarios for all four modules.
10. Finalize documentation, presentation support, and a clean
    distributable ZIP.

**Final goal:** A stable, reproducible, explainable, and judge-ready
working prototype.

Do not claim the application is bug-free or scientifically validated
unless evidence supports the claim.

------------------------------------------------------------------------

## 2. NON-NEGOTIABLE RULES

### Rule 1 --- Preserve working implementations

Do not rewrite working modules just to improve code style.

Particularly preserve:

-   Genomics engine: Harsh's reference implementation.
-   CRISPR engine: Yash's integrated implementation.
-   Population engine: Harsh's reference implementation, Ayush slot.
-   Rewilding engine: Harsh's reference implementation, Janvi slot.

Understand each module before changing anything.

### Rule 2 --- No fake functionality

Never use:

-   Hardcoded successful API responses.
-   Fake benchmark values.
-   Random UI values pretending to be scientific outputs.
-   Static mock results presented as live calculations.
-   Artificially generated test outputs in production workflows.
-   Fake health status.

Every displayed scientific result must originate from the corresponding
computation or be explicitly labelled as sample/demo data.

### Rule 3 --- No external dependency for scientific calculations

The project must work locally without external third-party scientific
APIs.

Do not introduce:

-   External AI APIs.
-   Cloud-hosted DNA analysis APIs.
-   External CRISPR prediction APIs.
-   Remote mock data services.
-   Unnecessary external data dependencies.

Local libraries and package dependencies are permitted.

Verify whether the current project actually satisfies this requirement
before claiming it.

### Rule 4 --- Preserve architecture

Frontend must communicate **only** with Java.

Java must be the **only** layer communicating with Python engines.

Architecture:

`React Frontend → Java Spring Boot Gateway → Python FastAPI Engines`

Do not introduce direct React-to-Python communication.

### Rule 5 --- No destructive changes

Before modifying anything:

-   Inspect Git status.
-   Identify current branch and commit.
-   Preserve user modifications.
-   Create a backup or safe Git checkpoint where appropriate.
-   Never overwrite unrelated files.
-   Never delete existing working functionality without a documented
    reason.

### Rule 6 --- Evidence-based completion

For every task, report:

-   What was inspected.
-   What was tested.
-   Exact command executed.
-   Actual result.
-   Files modified.
-   Remaining limitations.

Never claim a test passed without actually running it.

------------------------------------------------------------------------

## 3. CURRENT SYSTEM ARCHITECTURE

### Frontend

Directory: `frontend/`

-   React 18
-   TypeScript strict mode
-   Vite
-   Tailwind CSS
-   Recharts
-   React Router DOM
-   Lucide React
-   Vitest
-   React Testing Library

Port: `5173`

Frontend communicates exclusively with Java.

### Java Gateway

Directory: `java-backend/`

-   Java 17
-   Spring Boot 3.4.0
-   Maven
-   Spring RestClient
-   Bean Validation
-   JUnit 5
-   WireMock

Port: `8080`

Responsibilities:

-   Request validation.
-   FASTA validation.
-   Python engine routing.
-   Per-engine timeouts.
-   Standardized API envelopes.
-   Error handling.
-   Health aggregation.
-   Gateway execution timing.
-   Benchmark recording.

### Python Engines

Directory: `python-engines/`

Python 3.14.2, FastAPI, Uvicorn, Pydantic 2, pytest, Ruff.

  Engine         Port Purpose
  ------------ ------ ------------------------------------------
  Genomics       8001 DNA alignment and variant analysis
  CRISPR         8002 Guide generation and off-target analysis
  Population     8003 Genetic rescue simulation
  Rewilding      8004 Habitat suitability modelling

All four engines must remain independently runnable.

------------------------------------------------------------------------

## 4. PHASE 0 --- COMPLETE PROJECT AUDIT

Before changing code, inspect the entire repository.

Inspect:

-   Root directory.
-   Frontend directory.
-   Java backend directory.
-   All Python engine directories.
-   Scripts.
-   Documentation.
-   Configuration.
-   Test directories.
-   Example FASTA files.
-   Build files.
-   Dependency manifests.
-   GitHub workflows, if present.

Create a complete project inventory.

Check:

1.  Missing source files.
2.  Empty files.
3.  Duplicate implementations.
4.  Broken imports.
5.  Incorrect module paths.
6.  Unused or abandoned code.
7.  Missing dependencies.
8.  Incorrect environment variables.
9.  Incorrect API URLs.
10. Hardcoded machine-specific paths.
11. Untracked or accidentally excluded required files.
12. Secrets and credentials accidentally committed.
13. Incorrect startup scripts.
14. Incorrect ZIP exclusions.

Create:

`docs/FINAL_AUDIT_REPORT.md`

Include:

-   Repository structure.
-   Existing implementation status.
-   Problems discovered.
-   Risk severity.
-   Recommended fixes.
-   Files that must be preserved.

Do not start a rewrite before this audit.

------------------------------------------------------------------------

## 5. PHASE 1 --- FRONTEND AUDIT

Inspect every frontend component and route.

Pages:

1.  `OverviewPage.tsx`
2.  `GenomicsPage.tsx`
3.  `CrisprPage.tsx`
4.  `PopulationPage.tsx`
5.  `RewildingPage.tsx`
6.  `BenchmarkPage.tsx`

Inspect:

-   `src/services/api.ts`
-   `src/types/api.ts`
-   `RunHistoryContext.tsx`
-   `FastaInput.tsx`
-   `StatusStates.tsx`
-   `FloatingPillHeader.tsx`
-   `AppLayout.tsx`
-   `App.tsx`
-   `index.css`
-   `tailwind.config.js`

### A. Functional verification

Verify:

-   All six routes load.
-   Navigation works.
-   No blank pages.
-   No broken React components.
-   No uncaught browser errors.
-   All API calls go through Java.
-   Input validation works.
-   Loading indicators appear.
-   Error banners appear.
-   Retry buttons work.
-   Empty states work.
-   Successful results render correctly.
-   Session history records real executions only.
-   No fake benchmark or activity values appear.

### B. FASTA input verification

Test:

-   Valid FASTA.
-   Raw DNA sequence.
-   Lowercase DNA.
-   CRLF line endings.
-   Empty input.
-   Invalid characters.
-   Oversized files.
-   Multiple FASTA records.
-   Unsupported file extensions.
-   File upload failure.

Ensure error messages are understandable.

### C. Responsive design

Test at:

-   1920 × 1080
-   1366 × 768
-   1024 × 768
-   768 × 1024
-   390 × 844
-   360 × 800

Verify:

-   No horizontal overflow.
-   No overlapping text.
-   Tables remain usable.
-   Navigation remains accessible.
-   Charts resize properly.
-   Buttons remain usable.
-   Input fields are readable.

### D. Visual quality

Preserve the current editorial wildlife-conservation design system.

Expected style:

-   Warm ivory/parchment background.
-   Forest and sage green accents.
-   Earthy beige.
-   Deep charcoal typography.
-   Clean cards.
-   Consistent spacing.
-   Professional scientific dashboard.
-   Readable data visualizations.

Do not redesign everything unnecessarily. Fix only actual visual
defects.

------------------------------------------------------------------------

## 6. PHASE 2 --- JAVA BACKEND AUDIT

Inspect the complete `java-backend/` project.

Important components:

-   `HealthController.java`
-   `ModuleGatewayController.java`
-   `GatewayService.java`
-   `EngineClient.java`
-   `BenchmarkService.java`
-   `RestClientConfig.java`
-   `GlobalExceptionHandler.java`
-   All request DTOs.
-   `FastaValidator.java`
-   `ApiEnvelope.java`
-   `application.yml`

### A. API verification

Test these endpoints:

-   `GET /api/health`
-   `POST /api/genomics/analyze`
-   `POST /api/crispr/analyze`
-   `POST /api/population/simulate`
-   `POST /api/rewilding/simulate`
-   `GET /api/benchmark`

### B. Validation

Verify:

-   Missing fields.
-   Null values.
-   Empty strings.
-   Invalid FASTA.
-   Invalid DNA symbols.
-   Oversized inputs.
-   Invalid numeric parameters.
-   Negative values where not allowed.
-   Excessive simulation parameters.
-   Invalid grid dimensions.
-   Invalid warming delta.
-   Invalid seed values.

Use Bean Validation and custom validators consistently.

### C. Failure handling

Test:

  Failure                      Expected behaviour
  ---------------------------- --------------------------
  Invalid input                400 `INVALID_INPUT`
  Python calculation failure   502 `ENGINE_ERROR`
  Python unavailable           503 `ENGINE_UNAVAILABLE`
  Python timeout               504 `ENGINE_TIMEOUT`
  Unexpected Java failure      500 `INTERNAL_ERROR`

Ensure stack traces and internal secrets are never returned to the
frontend.

### D. Timeout and resilience

Verify:

-   Per-engine timeout configuration.
-   Connection failure handling.
-   No indefinite waiting.
-   Correct error mapping.
-   Correct response timing.
-   Thread safety of benchmark recording.

### E. Standard API envelope

Success:

``` json
{
  "status": "success",
  "module": "genomics",
  "execution_time_ms": 120,
  "data": {}
}
```

Error:

``` json
{
  "status": "error",
  "error": {
    "code": "INVALID_INPUT",
    "message": "Invalid request"
  }
}
```

Preserve the actual existing schema and verify frontend compatibility.
Do not break API contracts during improvements.

------------------------------------------------------------------------

## 7. PHASE 3 --- SCIENTIFIC VALIDATION: GENOMICS

Engine: `python-engines/genomics/`\
Port: `8001`

This is Harsh's reference implementation. Preserve it.

Core algorithms:

-   FASTA parsing.
-   DNA normalization.
-   Gotoh global alignment.
-   Affine gap penalties.
-   Banded DP fallback.
-   Variant detection.
-   SNP and indel normalization.
-   Codon annotation.
-   Conserved region identification.

### Required tests

**Test A --- Identical sequences**

Input two identical sequences.

Expected:

-   100% identity.
-   No SNPs.
-   No insertions.
-   No deletions.
-   No mismatches.

**Test B --- Single substitution**

Use two sequences differing at exactly one nucleotide.

Expected:

-   Exactly one SNP.
-   Correct 1-based coordinate.
-   Correct reference and alternate allele.

**Test C --- Insertion**

Introduce a known insertion.

Expected:

-   Correct indel classification.
-   Correct coordinate.
-   Correct sequence representation.

**Test D --- Deletion**

Introduce a known deletion.

Expected:

-   Correct deletion length.
-   Correct coordinate.
-   Correct variant representation.

**Test E --- Consecutive indels**

Check whether adjacent gap positions are merged correctly.

**Test F --- Repeated sequence indels**

Verify leftmost normalization where equivalent placements exist.

**Test G --- Codon annotations**

Verify:

-   Synonymous.
-   Nonsynonymous.
-   Nonsense.
-   Frameshift.
-   In-frame indel.
-   Unknown/noncoding.

**Test H --- FASTA edge cases**

Verify:

-   Multiple records.
-   Lowercase.
-   U-to-T normalization.
-   N ambiguity.
-   Invalid input.
-   Empty sequences.
-   Oversized sequences.

### Scientific requirements

Ensure:

-   Coordinates are clearly documented as 1-based Species A coordinates.
-   Identity percentage formula is documented.
-   Alignment scoring parameters are documented.
-   Unknown coding frame is not falsely presented as validated.
-   Pairwise global alignment limitations are disclosed.
-   Structural rearrangements are not claimed to be detected.

Compare results with independently constructed small examples.

Do not use the same implementation as both the test and its own oracle.

------------------------------------------------------------------------

## 8. PHASE 4 --- SCIENTIFIC VALIDATION: CRISPR

Engine: `python-engines/crispr/`\
Port: `8002`

Preserve Yash's integrated implementation.

Core features:

-   SpCas9.
-   NGG PAM scanning.
-   Forward and reverse strands.
-   20-nucleotide guides.
-   GC percentage.
-   Homopolymer detection.
-   Low-complexity detection.
-   Hamming-distance off-target search.
-   Exact mismatch coordinates.
-   Computational risk prioritization.

### Required tests

**Test A --- Forward strand:** Create a sequence containing a known
valid NGG PAM. Verify guide extraction and orientation.

**Test B --- Reverse strand:** Create a sequence containing a
reverse-complement PAM arrangement. Verify correct reverse-strand guide
extraction.

**Test C --- Invalid PAM:** Verify invalid PAM sites are excluded.

**Test D --- GC calculation:** Manually calculate expected GC percentage
and compare.

**Test E --- Homopolymer:** Use a guide with repeated bases. Verify the
warning.

**Test F --- Low complexity:** Use repetitive and low-complexity
sequences. Verify the warning.

**Test G --- Off-target mismatches:** Test sequences with exact match,
one mismatch, two mismatches, and more mismatches than the configured
threshold. Verify mismatch positions and counts.

**Test H --- Multi-record reference:** Verify reference FASTA records
are processed correctly.

**Test I --- Missing reference:** Verify UI clearly communicates that
reference-based off-target analysis was not performed.

### Critical scientific restrictions

-   Do not invent an on-target efficiency model.
-   Preserve `on_target_score: null`.
-   Preserve the explicit not-implemented method label.
-   Do not claim genome-wide safety based on partial references.
-   Do not claim indel/bulge detection if only Hamming distance is
    implemented.
-   Clearly label outputs as computational candidate prioritization.
-   Never claim experimental validation.

Verify that strand coordinates and mismatch coordinate conventions are
documented accurately.

------------------------------------------------------------------------

## 9. PHASE 5 --- SCIENTIFIC VALIDATION: POPULATION GENETIC RESCUE

Engine: `python-engines/population/`\
Port: `8003`

Current implementation:

Seeded diploid pedigree simulation comparing:

1.  Random Mating.
2.  Genetic Rescue.

Metrics:

-   Wright's pedigree inbreeding coefficient F.
-   Observed heterozygosity Ho.
-   Allelic diversity.
-   Population size.
-   Extinction probability.
-   95% Wilson confidence interval.

Inputs:

-   Founders.
-   Generations.
-   Replicates.
-   Seed.
-   Rescue generation.
-   Migrants.
-   Donor diversity.

### Required scientific audit

**A. Seed reproducibility**

Same seed + same inputs must produce identical outputs. Different seeds
should be allowed to produce different stochastic trajectories.

**B. Pedigree and inbreeding**

Verify Wright's pedigree kinship/inbreeding implementation
independently.

Check:

-   Parent relationships.
-   Founder assumptions.
-   Relatedness.
-   Offspring inbreeding.
-   Generational propagation.
-   Rescue donor relationships.

Do not replace pedigree F with an unrelated approximation.

**C. Genetic rescue**

Verify:

-   Donor alleles are actually inherited.
-   Rescue occurs at the requested generation.
-   Migrant count is respected.
-   Donor diversity affects the simulation according to documented
    assumptions.
-   Rescue does not automatically guarantee improvement.
-   Both scenarios use fair and clearly documented comparison
    assumptions.

**D. Heterozygosity**

Manually verify observed heterozygosity for small diploid populations.
Document the exact denominator and missing-data conventions.

**E. Allelic diversity**

Verify the implementation and clearly define what the metric measures.

**F. Extinction probability**

Verify:

-   Quasi-extinction threshold is explicitly defined.
-   Replicate outcomes are counted correctly.
-   Probability is based on actual replicate outcomes.
-   Wilson interval formula is correct.
-   Zero-event cases work.
-   All-event cases work.
-   Confidence interval stays within \[0,1\].

**G. Parameter validation**

Test extreme and invalid inputs. Ensure large requests cannot exhaust
system memory or CPU unexpectedly.

**H. Scientific disclosure**

The module is a simplified unlinked biallelic model. It is not a
complete species-specific demographic forecast.

Document assumptions and limitations in both UI and README.

------------------------------------------------------------------------

## 10. PHASE 6 --- SCIENTIFIC VALIDATION: ECOLOGICAL REWILDING

Engine: `python-engines/rewilding/`\
Port: `8004`

Current implementation:

-   Seeded synthetic spatial grid.
-   Seven-factor habitat suitability scoring.
-   Current versus warmed scenario.
-   Configurable warming delta.
-   CSS heatmap display.
-   Factor contribution chart/table.

### Seven factors

Audit the actual implementation and verify all seven documented factors:

1.  Temperature.
2.  Precipitation.
3.  Vegetation.
4.  Water availability.
5.  Habitat area.
6.  Fragmentation.
7.  Human disturbance.

### Required tests

**A. Seed reproducibility:** Same seed and parameters must reproduce the
same synthetic grid.

**B. Factor scoring:** Independently verify input values, normalized
scores, factor weights, weighted contributions, and overall suitability
score.

**C. Weight correctness:** Check weights are valid, non-negative,
normalized correctly if normalization is used, and contributions sum
consistently with the overall model.

**D. Warming scenario:** Verify current versus warmed calculations. A
+2.5°C change should affect temperature-related scoring according to the
actual model. Unknown future factors must not be arbitrarily penalized.

**E. Grid integrity:** Verify rows and columns, cell counts,
coordinates, score ranges, heatmap mapping, and consistency between
backend data and UI.

**F. UI:** Verify current heatmap, warmed heatmap, legend, factor
contribution chart, factor table, responsive behaviour, and accessible
labels.

**G. Synthetic data disclosure:** Every synthetic dataset must clearly
display:

`SYNTHETIC / SAMPLE DATA`

Never imply the synthetic grid is actual satellite imagery, GIS data, or
a validated regional climate forecast.

The model is a heuristic habitat suitability prototype, not a
species-specific validated ecological forecast.

------------------------------------------------------------------------

## 11. PHASE 7 --- INTEGRATION TESTING

Test the complete system:

`React → Java → Python → Java → React`

Run each engine independently.

Then run the entire application using the official startup scripts.

Verify:

1.  All services start.
2.  All health checks respond.
3.  All API endpoints work.
4.  All four modules return valid data.
5.  Errors propagate correctly.
6.  Timeouts work.
7.  Benchmark records actual execution.
8.  Session history records real runs.
9.  UI updates with API results.
10. No direct Python requests originate from frontend.

Verify all service URLs are configurable and no machine-specific paths
remain.

------------------------------------------------------------------------

## 12. PHASE 8 --- LOCAL-ONLY OPERATION VERIFICATION

The project promises:

-   Zero external third-party scientific APIs.
-   Local scientific computation.
-   Self-hosted services.

Verify this claim.

Inspect:

-   Frontend API service.
-   Java HTTP clients.
-   Python imports.
-   Configuration.
-   Environment variables.
-   Runtime network dependencies.
-   External URLs.
-   Remote assets.
-   Telemetry and analytics dependencies.

Separate build-time package downloads from runtime external API calls.

If possible, run the application with external internet access disabled
after all required packages are installed.

Verify:

-   Frontend loads.
-   Java starts.
-   Python services start.
-   All four modules execute.
-   No hidden external API calls are required.

Do not claim complete offline operation unless the actual verification
proves it.

Document any external runtime dependency that remains.

------------------------------------------------------------------------

## 13. PHASE 9 --- AUTOMATED TEST SUITE

Previously reported baseline:

  Layer               Previous checks
  ----------------- -----------------
  Python pytest                    92
  Java Maven                       16
  Frontend Vitest                  13
  Live E2E                          6
  **Total**                   **127**

These are reported historical results, not proof of the current working
tree.

Run the tests again from the current code.

### Python

Run pytest independently for all four engines. Run Ruff.

### Java

Run:

`mvn clean test`

### Frontend

Run:

`npm test`

`npm run lint`

`npx tsc --noEmit`

`npm run build`

### Integration

Run:

`python scripts/smoke_test.py`

Use the actual project scripts and adapt commands to the existing
configuration.

Do not silently skip tests.

Report:

-   Tests passed.
-   Tests failed.
-   Tests skipped.
-   Warnings.
-   Build results.
-   Reproducible failures.

Update the test count only after actual execution.

Do not count lint/build checks as automated test cases.

------------------------------------------------------------------------

## 14. PHASE 10 --- REAL BROWSER TESTING

A previous headless Chrome DevTools inspection was not verified because
`DevToolsActivePort` was unavailable.

Do not pretend browser verification is complete.

Use available browser automation or an actual browser.

Inspect:

-   Overview page.
-   Genomics page.
-   CRISPR page.
-   Population page.
-   Rewilding page.
-   Benchmark page.

For each page:

1.  Open the route.
2.  Inspect visual layout.
3.  Submit valid data.
4.  Submit invalid data.
5.  Verify loading state.
6.  Verify results.
7.  Verify errors.
8.  Inspect browser console.
9.  Inspect network requests.
10. Capture screenshots if supported.

Fix actual issues.

If automated browser testing cannot run, explicitly mark manual browser
inspection as pending and provide a clear manual testing procedure.

------------------------------------------------------------------------

## 15. PHASE 11 --- PERFORMANCE AND SECURITY

### Performance

Check:

-   DNA input limits.
-   Alignment performance.
-   Off-target search performance.
-   Population simulation runtime.
-   Rewilding grid performance.
-   API timeouts.
-   Frontend rendering.
-   Memory usage for large requests.

Set reasonable limits based on measured behaviour. Do not optimize based
on assumptions.

### Security and robustness

Inspect:

-   CORS.
-   Input validation.
-   File size limits.
-   Path traversal risks.
-   Unsafe file handling.
-   Unhandled exceptions.
-   Error message leakage.
-   Secrets.
-   Dependency vulnerabilities where tooling is available.

Do not add authentication or a database unless genuinely required by the
existing project requirements.

------------------------------------------------------------------------

## 16. PHASE 12 --- LIVE DEMO PREPARATION

Create reliable, reproducible demonstration inputs.

Directory:

`demo/`

Suggested files:

-   `genomics_species_a.fasta`
-   `genomics_species_b.fasta`
-   `crispr_target.fasta`
-   `crispr_reference.fasta`
-   `demo_scenarios.md`

Each example must have:

-   Purpose.
-   Input.
-   Expected observable behaviour.
-   Actual verified output.
-   Explanation of limitations.

Prepare five live demonstrations.

### Demo 1 --- Genomics

Show FASTA input, alignment, identity percentage, SNP, indel, codon
annotation, and variant table.

### Demo 2 --- CRISPR

Show target DNA, PAM identification, guide candidates, GC percentage,
off-target matches, mismatch coordinates, and `on_target_score = null`.

### Demo 3 --- Population

Show Random Mating, Genetic Rescue, population trajectories, Ho, F,
allelic diversity, extinction probability, and Wilson confidence
interval.

### Demo 4 --- Rewilding

Show region input, synthetic grid, current suitability, +2.5°C scenario,
heatmap comparison, and seven-factor contribution.

### Demo 5 --- System Architecture and Benchmark

Show health dashboard, all relevant pages/services, API gateway, Python
service separation, actual execution timing, and benchmark page.

Every demo must be rehearsed at least once with the final code.

------------------------------------------------------------------------

## 17. PHASE 13 --- JUDGE-READY DOCUMENTATION

Create or update the following.

### `README.md`

Must include:

1.  Project overview.
2.  Problem statement.
3.  Proposed solution.
4.  Core features.
5.  Architecture diagram.
6.  Technology stack.
7.  Folder structure.
8.  Installation instructions.
9.  Environment configuration.
10. Startup instructions.
11. API endpoint documentation.
12. Example requests.
13. Testing instructions.
14. Scientific assumptions.
15. Scientific limitations.
16. Demo instructions.

### `docs/ARCHITECTURE.md`

Explain frontend, Java Gateway, Python services, request flow, API
envelopes, error handling, health checks, and benchmarking.

### `docs/SCIENTIFIC_METHODS.md`

For every module document:

-   Algorithm.
-   Mathematical or computational method.
-   Input parameters.
-   Output metrics.
-   Assumptions.
-   Validation examples.
-   Limitations.
-   References where applicable.

Do not fabricate research citations.

### `docs/DEMO_SCRIPT.md`

Create a 2.5--3 minute demo/pitch flow with opening, problem, solution,
architecture, four modules, testing evidence, limitations, and closing.

### `docs/JUDGE_QA.md`

Create at least 30 likely technical questions and accurate answers.

Cover:

-   Why Java and Python?
-   Why React?
-   Why FastAPI?
-   What is Gotoh alignment?
-   What is affine gap penalty?
-   What is a SNP?
-   What are insertions and deletions?
-   What is PAM?
-   Why SpCas9 NGG?
-   What is Hamming distance?
-   What does `on_target_score` null mean?
-   What is Wright's inbreeding coefficient?
-   What is heterozygosity?
-   What is genetic rescue?
-   What is Wilson confidence interval?
-   What is habitat suitability?
-   Why synthetic data?
-   What happens when an engine fails?
-   How are outputs verified?
-   What are the scientific limitations?

Answers must match actual code behaviour.

------------------------------------------------------------------------

## 18. PHASE 14 --- FINAL STARTUP AND CLEAN CLONE TEST

Verify:

-   `scripts/run_all.bat`
-   `scripts/run_all.sh`

Ensure they:

-   Start all required services.
-   Use correct working directories.
-   Handle missing dependencies clearly.
-   Do not silently hide startup failures.
-   Do not use machine-specific absolute paths.
-   Display service URLs and health information.

Perform a clean-clone test in a separate temporary directory.

Do not overwrite the existing working repository.

Verify that the project can be installed and started using only the
README instructions.

------------------------------------------------------------------------

## 19. PHASE 15 --- FINAL ZIP PACKAGING

Create:

`genetic-rescue-os-final.zip`

Include:

-   Source code.
-   Required scripts.
-   Documentation.
-   Tests.
-   Example FASTA files.
-   Configuration templates.
-   Demo files.

Exclude:

-   `node_modules/`
-   `.venv/`
-   `venv/`
-   `target/`
-   `__pycache__/`
-   `.pytest_cache/`
-   `.ruff_cache/`
-   `.vite/`
-   Build caches.
-   Temporary logs.
-   Local secrets.
-   `.env` files containing credentials.
-   IDE temporary files.

Include `.env.example` where appropriate.

After creating the ZIP:

1.  List archive contents.
2.  Verify important files exist.
3.  Extract it into a separate directory.
4.  Confirm the archive is not corrupt.
5.  Check that it contains all required source files.
6.  Record the exact file size and SHA-256 checksum.

Do not claim ZIP verification without extracting and inspecting it.

------------------------------------------------------------------------

## 20. FINAL ACCEPTANCE CRITERIA

The project is ready for final demonstration only when the following are
verified:

-   [ ] All six frontend routes work.
-   [ ] All four Python engines start independently.
-   [ ] Java gateway routes all four engines.
-   [ ] Frontend communicates only with Java.
-   [ ] Standard API envelope works.
-   [ ] Validation and error handling work.
-   [ ] Genomics known-answer tests pass.
-   [ ] CRISPR known-answer tests pass.
-   [ ] Population scientific tests pass.
-   [ ] Rewilding scientific tests pass.
-   [ ] Seed reproducibility is verified.
-   [ ] Synthetic data is explicitly disclosed.
-   [ ] No fake scientific output exists.
-   [ ] No unsupported scientific claims appear.
-   [ ] All automated tests are freshly executed.
-   [ ] All six live E2E scenarios are verified or actual results
    documented.
-   [ ] Browser inspection is completed or clearly marked pending.
-   [ ] Local-only operation is tested.
-   [ ] README and technical documentation are complete.
-   [ ] Demo inputs are prepared.
-   [ ] Startup scripts work.
-   [ ] Clean-clone build works.
-   [ ] Final ZIP is extracted and verified.

------------------------------------------------------------------------

## 21. REQUIRED FINAL REPORT

At the end, create:

`docs/FINAL_HACKATHON_READINESS_REPORT.md`

Use this structure:

### A. Executive Summary

-   Current project condition.
-   Overall readiness.
-   Major strengths.
-   Remaining risks.

### B. File and Folder Audit

-   Files inspected.
-   Missing files.
-   Files created.
-   Files modified.
-   Files intentionally preserved.

### C. Module Verification

For each of four modules:

-   Functionality.
-   Scientific tests.
-   Known-answer test results.
-   Performance.
-   Limitations.

### D. Backend Verification

-   Java test results.
-   Python test results.
-   API endpoint results.
-   Failure handling.

### E. Frontend Verification

-   Six routes.
-   Responsive checks.
-   Browser findings.
-   API integration.

### F. Test Summary

Report exact actual counts.

Separate:

-   Automated unit tests.
-   Integration tests.
-   E2E tests.
-   Lint checks.
-   Type checks.
-   Build checks.
-   Manual browser checks.

### G. Bugs Found and Fixed

For every issue:

-   Severity.
-   Root cause.
-   Files affected.
-   Fix.
-   Regression test.

### H. Known Limitations

Be honest about:

-   Synthetic datasets.
-   Simplified population model.
-   CRISPR model limitations.
-   Pairwise alignment limitations.
-   Lack of experimental validation.
-   Lack of validated species-specific ecological forecasts.

### I. Demo Readiness

-   Demo input files.
-   Demo sequence.
-   Verified outputs.
-   Startup commands.
-   Backup plan.

### J. Final Deliverables

-   Documentation paths.
-   Demo paths.
-   ZIP path.
-   ZIP size.
-   SHA-256.
-   Verification result.

### K. Final Status

Choose one:

-   READY FOR JUDGING.
-   READY WITH DOCUMENTED LIMITATIONS.
-   NOT READY --- CRITICAL ISSUES REMAIN.

Explain the evidence supporting the decision.

------------------------------------------------------------------------

## 22. EXECUTION INSTRUCTIONS

Work systematically.

Do not attempt to change everything in one operation.

Follow this exact order:

1.  Inspect and audit.
2.  Create baseline report.
3.  Test existing code.
4.  Identify reproducible problems.
5.  Fix high-priority defects.
6.  Run regression tests.
7.  Validate scientific calculations.
8.  Test full-stack integration.
9.  Verify browser behaviour.
10. Verify local-only operation.
11. Prepare demo inputs.
12. Finalize documentation.
13. Run clean-clone test.
14. Package final ZIP.
15. Produce final readiness report.

After each major phase, provide a concise progress report.

If a requirement cannot be verified, explicitly state that it is
unverified.

If a scientific question cannot be answered from the implementation, do
not invent an answer.

If a test fails, investigate and fix it where safe. Do not delete or
weaken the test to obtain a passing result.

**Most important:** Preserve the existing working system. Make the
smallest correct changes necessary. Prioritize scientific correctness,
reproducibility, transparent limitations, real functionality, and
reliable live demonstration over adding unnecessary features.

**Begin with PHASE 0. Do not skip the audit.**
