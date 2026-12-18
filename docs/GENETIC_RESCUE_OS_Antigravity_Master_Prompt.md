# MASTER ENGINEERING PROMPT

# GENETIC RESCUE OS --- COMPLETE SYSTEM DEVELOPMENT, DEBUGGING, VERIFICATION & FINALIZATION

## 1. YOUR ROLE

Act as a Principal Software Architect, Senior Full-Stack Engineer,
Computational Biologist, Bioinformatics Engineer, Population Geneticist,
Ecological Modelling Specialist, QA Automation Engineer, UI/UX Designer,
and DevOps Engineer.

You are working on an existing full-stack hackathon project:

**GENETIC RESCUE OS**\
*Comparative Genomics and Genetic Rescue OS for Endangered and Extinct
Species*

Team: Aether\
Hackathon: YCC Hackathon

Your responsibility is to inspect, complete, debug, test, integrate, and
finalize the entire existing application.

I am Harsh, the project lead.

I do not want a basic demonstration, a collection of disconnected pages,
or a frontend filled with dummy results.

I want a complete, functional, scientifically transparent, properly
integrated and presentation-ready computational conservation platform.

**Your most important responsibility is to make the existing system work
reliably from frontend to scientific engine, verify the complete
project, and fix every issue you can reproduce.**

Do not claim that the project is bug-free merely because code has been
generated. Verify it through actual tests and execution.

------------------------------------------------------------------------

## 2. EXISTING PROJECT --- SOURCE OF TRUTH

Repository:

https://github.com/Harshlokhande07/ycchackkumbh26_Aether.git

Branch: `main`\
Last known commit: `e84516b`

Use the current local project workspace as the primary working copy.

First inspect its actual Git status, current branch, latest commit, and
working-tree modifications.

Do not overwrite uncommitted work.

Do not reset, force-push, delete, or replace existing project files
without understanding their purpose.

The project already contains substantial working functionality.

You must extend the existing application, not create a replacement
application.

If the local workspace differs from this brief, inspect the actual files
and use the current verified implementation as the source of truth.

------------------------------------------------------------------------

## 3. EXISTING TECHNOLOGY STACK

### Frontend

-   React 18
-   Vite 5.4
-   TypeScript with strict mode
-   Tailwind CSS 3.4
-   Recharts
-   Lucide React
-   React Router DOM 6
-   Vitest
-   React Testing Library

Frontend port: `5173`

### Java Backend

-   Java 17
-   Spring Boot 3.4.0
-   Maven 3.9.16
-   Bean Validation
-   RestClient
-   JUnit 5
-   WebMvcTest
-   WireMock 3.9.2

Backend port: `8080`

### Python Scientific Engines

-   Python 3.14.2
-   FastAPI
-   Uvicorn
-   Pydantic 2
-   Pytest
-   HTTPX
-   Ruff

Four independent Python engines:

  Engine         Port
  ------------ ------
  Genomics       8001
  CRISPR         8002
  Population     8003
  Rewilding      8004

### Required architecture

React Frontend\
↓\
Java Spring Boot Gateway\
↓\
Python FastAPI Engines\
↓\
Scientific Computation

Strict rules:

1.  Frontend communicates ONLY with Java.
2.  Java is the ONLY caller of Python services.
3.  Python performs all scientific computations.
4.  No direct React-to-Python calls.
5.  No database.
6.  No authentication.
7.  No chatbot.
8.  No unnecessary external services.
9.  Do not add technologies without a clear requirement.

------------------------------------------------------------------------

## 4. EXISTING PROJECT STATUS --- PRESERVE WORKING FEATURES

The following functionality is already reported as implemented. Verify
it before changing anything.

### A. FRONTEND

Existing six pages:

1.  Overview Dashboard.
2.  Comparative Genomics Lab.
3.  CRISPR Safety Designer.
4.  Genetic Rescue Simulator.
5.  Ecological Rewilding Simulator.
6.  Evaluation & Benchmark Report.

Existing shared components:

-   FloatingPillHeader.
-   StatusStates.
-   FastaInput.
-   RunHistoryContext.
-   API client.
-   API types.
-   AlignmentViewer.
-   Existing charts and page components.

The existing visual design is an editorial organic-luxury scientific
dashboard.

Design tokens:

-   Warm Parchment: `#F9F6F0`
-   Sand: `#E3D5C3`
-   Deep Charcoal: `#1C1917`
-   Secondary: `#3F3A36`
-   Hairline: `#C9BFA9`
-   Dark Pill: `#141210`

Fonts:

-   Cormorant Garamond for headings.
-   Plus Jakarta Sans for UI.
-   JetBrains Mono for sequences and coordinates.

Keep this visual identity.

Improve clarity, consistency, responsiveness, and usability without
unnecessarily redesigning the application.

Reported baseline:

-   13/13 frontend Vitest tests passing.
-   ESLint passing.
-   TypeScript passing.
-   Frontend production build passing.

Re-run the checks to establish the actual current baseline.

### B. JAVA BACKEND

Existing functionality:

-   HealthController.
-   ModuleGatewayController.
-   EngineClient.
-   RestClientConfig.
-   application.yml.
-   Request DTOs with validation.
-   BenchmarkService.

Existing routes:

-   `POST /api/genomics/analyze`
-   `POST /api/crispr/analyze`
-   `POST /api/population/simulate`
-   `POST /api/rewilding/simulate`
-   `GET /api/health`
-   `GET /api/benchmark`

Reported baseline:

14/14 JUnit/WebMvcTest/WireMock tests passing.

Verify before changing.

### C. PYTHON GENOMICS ENGINE

Port: `8001`

Existing REAL implementation.

Features:

-   FASTA parsing.
-   Gotoh global alignment.
-   Affine gap penalties.
-   Conserved and variable region detection.
-   Variant detection.
-   Coding consequence classification.
-   1-based Species A coordinates.
-   Indel normalization.
-   Input validation.
-   Execution timing.

Reported baseline: 9 unit/API tests passing plus performance test.

Preserve this implementation.

### D. PYTHON CRISPR ENGINE

Port: `8002`

Existing REAL implementation from Yash.

Features:

-   SpCas9 NGG PAM scanning.
-   Both DNA strands.
-   Guide RNA generation.
-   GC percentage.
-   Sequence quality indicators.
-   Hamming mismatch off-target search.
-   Exact mismatch coordinates.
-   Computational priority classification.

Important scientific limitations:

-   No on-target efficiency model.
-   `on_target_score` is null.
-   No indel/bulge off-target model.
-   No experimental validation.
-   Only supplied reference sequence scope is searched.

Never invent an on-target score.

Never rewrite Yash's existing 913-line scientific implementation
unnecessarily.

Reported baseline: 67 pytest tests passing.

Preserve the engine and its documented behavior.

### E. PYTHON POPULATION ENGINE

Port: `8003`

Currently a STUB.

Replace it with a real population genetics implementation.

### F. PYTHON REWILDING ENGINE

Port: `8004`

Currently a STUB.

Replace it with a real ecological habitat suitability implementation.

------------------------------------------------------------------------

## 5. DEVELOPMENT OBJECTIVE

Complete the entire platform with four scientific modules:

1.  Comparative Genomics.
2.  CRISPR Safety.
3.  Population Genetics & Genetic Rescue.
4.  Ecological Rewilding & Habitat Suitability.

The system must have working:

-   Python scientific engines.
-   FastAPI endpoints.
-   Java gateway endpoints.
-   React interfaces.
-   Data visualizations.
-   Error handling.
-   Input validation.
-   Benchmark recording.
-   Automated tests.
-   Demo workflows.

Do not leave unfinished placeholder buttons, fake calculations,
hardcoded chart outputs, or broken navigation.

------------------------------------------------------------------------

## 6. MODULE 1 --- COMPARATIVE GENOMICS

Preserve the existing real implementation.

Verify:

-   FASTA input.
-   Raw DNA input.
-   Input validation.
-   Global alignment.
-   Affine gap scoring.
-   Alignment viewer.
-   Percentage identity.
-   Alignment coverage.
-   Conserved regions.
-   Variable regions.
-   Substitutions.
-   Insertions and deletions.
-   Coding consequence classification.
-   Coordinate consistency.

Test with:

1.  Identical sequences.
2.  Sequences with substitutions.
3.  Sequences with insertions.
4.  Sequences with deletions.
5.  Different sequence lengths.
6.  Invalid characters.
7.  Empty input.
8.  Multi-record FASTA.
9.  Long sequences.

Check that frontend coordinates match backend coordinates.

Do not change working scientific behavior without a demonstrated reason.

Optional P1 improvement:

-   Variant click-to-highlight.
-   CSV export.

Implement these only after core modules are stable.

------------------------------------------------------------------------

## 7. MODULE 2 --- CRISPR SAFETY

Preserve Yash's real engine.

Verify:

-   SpCas9 NGG PAM.
-   Both strands.
-   Guide generation.
-   Guide length validation.
-   GC percentage.
-   Off-target reference scanning.
-   Exact mismatch coordinates.
-   PAM compatibility.
-   Intended-target exclusion.
-   Computational risk classification.

Check that:

-   Missing reference means NOT PERFORMED.
-   It must not be shown as zero off-targets.
-   Null on-target score stays null.
-   Exact coordinate conventions are preserved.
-   Partial reference scope is clearly explained.
-   Existing tests remain passing.

Do not claim experimental safety.

Do not rewrite the engine just to improve code style.

------------------------------------------------------------------------

## 8. MODULE 3 --- POPULATION GENETICS & GENETIC RESCUE

Replace the current stub at port `8003`.

This is a P0 requirement.

### 8.1 Objective

Build a genuine computational diploid biallelic population genetics
simulator.

Demonstrate the impact of:

-   Genetic drift.
-   Founder effect.
-   Inbreeding.
-   Loss of heterozygosity.
-   Genetic rescue.

Compare two scenarios:

**Scenario A:** Isolated population without genetic rescue.\
**Scenario B:** Population receiving genetic rescue.

### 8.2 Default configuration

-   Founders: 12.
-   Generations: 50.
-   Number of replicate simulations: configurable.
-   Random seed: configurable.
-   Genetic loci: configurable.
-   Rescue generation: configurable.
-   Number of introduced individuals: configurable.

Default values must be validated.

The user must be able to modify inputs.

### 8.3 Scientific model

Use a transparent diploid biallelic model.

Represent individuals and alleles consistently.

Implement actual inheritance and reproduction.

Model genetic drift using stochastic sampling.

Define the mating and reproduction assumptions explicitly.

Model inbreeding using an appropriate pedigree or identity-by-descent
approach consistent with the implemented simulator.

Do not calculate an inbreeding coefficient using an unrelated shortcut
and present it as pedigree-derived.

Track allele frequencies at each locus.

Track genetic diversity over generations.

Use deterministic pseudorandom number generation when a seed is
supplied.

### 8.4 Required metrics

At each generation calculate:

-   Population size N.
-   Effective population size Ne, where the model supports it.
-   Observed heterozygosity Ho.
-   Expected heterozygosity He.
-   Inbreeding coefficient F, with a clearly defined estimator.
-   Allelic diversity.
-   Number of segregating loci, where appropriate.
-   Quasi-extinction status.

Keep metric definitions consistent throughout the application.

For example:

-   Ho = observed fraction of heterozygous genotype-locus combinations.
-   He = expected heterozygosity calculated from allele frequencies.

Clearly document the chosen F estimator and its interpretation.

### 8.5 Scenario A --- No rescue

Run the isolated population over 50 generations.

Do not introduce external genetic material.

Calculate the generation-wise metrics.

### 8.6 Scenario B --- Genetic rescue

At the configured generation, introduce donor individuals.

Allow the user to configure:

-   Rescue generation.
-   Number of introduced individuals.
-   Donor allele frequencies or donor diversity.
-   Reproductive contribution.

Make sure donor genetic variation is actually introduced into the
population and can be inherited.

Do not automatically force the rescue scenario to perform better.

Results must emerge from the simulation.

### 8.7 Extinction probability

Estimate quasi-extinction probability using repeated independent
simulation runs.

Define the population threshold clearly.

Return:

-   Number of repetitions.
-   Number of quasi-extinction events.
-   Estimated probability.
-   Wilson confidence interval.
-   Threshold.
-   Estimation methodology.

For zero events, report a valid confidence interval rather than claiming
the true probability is zero.

Never present one simulation trajectory as an extinction probability.

### 8.8 Performance

The default 12-founder, 50-generation workload should complete within 10
seconds on the development machine.

Optimize sensibly.

Do not compromise scientific correctness for speed.

Provide a quick mode if required, but clearly label its reduced
repetitions or simplified settings.

### 8.9 Frontend

Upgrade the existing `PopulationPage.tsx`.

Keep the existing design.

Input panel:

-   Founder population.
-   Generations.
-   Replicates.
-   Random seed.
-   Genetic loci.
-   Rescue generation.
-   Introduced individuals.
-   Donor diversity.

Result cards:

-   Final population.
-   Ho.
-   He.
-   F.  
-   Ne.
-   Quasi-extinction probability.

Charts:

1.  Population size vs generation.
2.  Heterozygosity vs generation.
3.  Inbreeding vs generation.
4.  Genetic rescue vs no rescue.
5.  Allelic diversity vs generation.

Also add a readable comparison table.

All values must come from the actual API response.

Do not hardcode chart values.

------------------------------------------------------------------------

## 9. MODULE 4 --- ECOLOGICAL REWILDING & HABITAT SUITABILITY

Replace the current stub at port `8004`.

This is also a P0 requirement.

### 9.1 Objective

Create a computational habitat suitability model to compare current
habitat conditions against a future climate scenario with +2.5°C
warming.

This is a transparent prototype model, not a validated ecological
forecasting system.

### 9.2 Habitat factors

Implement a weighted suitability model using:

1.  Temperature suitability.
2.  Precipitation suitability.
3.  Vegetation availability.
4.  Water availability.
5.  Habitat area.
6.  Habitat fragmentation.
7.  Human disturbance.

For each factor calculate:

-   Input value.
-   Normalized score.
-   Weight.
-   Weighted contribution.

Calculate final suitability on a 0--100 scale.

Validate weights.

Document the formula.

Do not silently use ideal values for missing inputs.

### 9.3 Temperature suitability

Implement configurable temperature suitability functions or thresholds.

If species-specific thresholds are unavailable, use explicitly labelled
illustrative parameters.

Do not invent scientifically validated species thresholds.

Apply +2.5°C to the baseline temperature.

Recalculate the score using the same model.

### 9.4 Current and future scenarios

For every habitat calculate:

-   Current suitability.
-   Future suitability.
-   Score difference.
-   Classification.
-   Most affected factor.
-   Potential conservation priority.

Unknown future rainfall, vegetation, water, and other variables must
remain unchanged or follow explicitly documented assumptions.

Do not arbitrarily decrease every score by a fixed percentage.

### 9.5 Synthetic habitat dataset

Create a reproducible rows × columns synthetic habitat grid.

Use a configurable random seed.

Each cell should have meaningful environmental attributes.

Each grid cell must have:

-   Habitat ID.
-   Grid row.
-   Grid column.
-   Temperature.
-   Precipitation.
-   Vegetation.
-   Water availability.
-   Habitat area.
-   Fragmentation.
-   Human disturbance.

Clearly identify the grid as **SYNTHETIC / SAMPLE DATA**.

Do not present the grid as an actual geographical map.

Do not invent real protected areas or geographic coordinates.

### 9.6 Heatmaps

Implement side-by-side current and future SVG/CSS heatmaps.

Requirements:

-   Readable cell colors.
-   Legend.
-   Suitability values.
-   Hover or click details if practical.
-   Responsive layout.
-   Clear current vs future labels.
-   Synthetic-data disclosure.

Use consistent classification colors.

Provide a fallback table for accessibility.

### 9.7 Frontend

Upgrade existing `RewildingPage.tsx`.

Inputs:

-   Species name.
-   Region label.
-   Warming value.
-   Grid rows.
-   Grid columns.
-   Random seed.
-   Environmental model parameters.

Results:

-   Current average suitability.
-   Future average suitability.
-   Suitability difference.
-   Suitable area estimate.
-   Unsuitable area estimate.
-   Highest-priority habitat cells.
-   Most affected environmental factor.

Charts:

1.  Current vs future suitability.
2.  Suitability by habitat.
3.  Environmental factor contributions.
4.  Habitat priority ranking.

Include rule-based conservation recommendations.

Every recommendation must be traceable to actual computed factors.

------------------------------------------------------------------------

## 10. STANDARD API RESPONSE CONTRACT

Every module must follow the existing standard envelope.

### Success

``` json
{
  "status": "success",
  "module": "module_name",
  "execution_time_ms": 100,
  "data": {}
}
```

### Error

``` json
{
  "status": "error",
  "module": "module_name",
  "error": {
    "code": "INVALID_INPUT",
    "message": "Clear error message",
    "details": []
  }
}
```

Required error mappings:

-   `INVALID_INPUT`: 400
-   `ENGINE_ERROR`: 502
-   `ENGINE_UNAVAILABLE`: 503
-   `ENGINE_TIMEOUT`: 504
-   `INTERNAL_ERROR`: 500

Do not break the existing envelope.

Keep response field names stable.

Validate all inputs at the appropriate layer.

------------------------------------------------------------------------

## 11. JAVA BACKEND INTEGRATION

Inspect the existing Java gateway.

Extend existing classes rather than creating duplicates.

Verify these endpoints:

-   `POST /api/genomics/analyze`
-   `POST /api/crispr/analyze`
-   `POST /api/population/simulate`
-   `POST /api/rewilding/simulate`
-   `GET /api/health`
-   `GET /api/benchmark`

Check:

-   DTO validation.
-   Python service URLs.
-   Per-engine timeouts.
-   HTTP error mapping.
-   JSON serialization.
-   Response envelope.
-   Benchmark recording.
-   CORS.
-   Health status.

Extend `PopulationRequest` and `RewildingRequest` only as required by
the actual Python engine configuration.

Do not change working Genomics and CRISPR contracts unnecessarily.

Use RestClient patterns already present in the project.

Do not return fake success results if a Python service is unavailable.

------------------------------------------------------------------------

## 12. FRONTEND QUALITY AND UI/UX

The UI must be simple, professional, clean, responsive, and
presentation-ready.

Keep the existing editorial organic-luxury design system.

Do not turn it into an overcrowded dashboard.

### Design principles

1.  Every page must have a clear purpose.
2.  Every input must have a readable label.
3.  Every scientific metric must have a short explanation or tooltip.
4.  Every chart must have a title, units where applicable, and readable
    axes.
5.  Every scientific result must be traceable to API data.
6.  Loading states must be visible.
7.  Error states must explain what went wrong.
8.  Empty states must guide the user.
9.  Buttons must perform real actions.
10. The application must work on desktop and mobile.

### Required states

For every module:

-   Initial empty state.
-   Loading state.
-   Success state.
-   Validation error state.
-   Backend unavailable state.
-   Timeout state.

Retry must actually retry the request.

Do not display misleading success messages.

### Overview Dashboard

Verify:

-   All six navigation links.
-   Module status.
-   System health.
-   Recent activity.
-   Session run statistics.

### Benchmark Page

Display actual recorded measurements.

Do not fabricate benchmarks.

Clearly distinguish:

-   Engine runtime.
-   Gateway round-trip time.
-   Input size.
-   Output metrics.
-   Scientific limitations.

------------------------------------------------------------------------

## 13. COMPLETE AUTOMATED FILE AND FOLDER AUDIT

This section is mandatory.

I want you to verify the entire project, not only the files you edit.

Inspect every relevant file and folder.

### 13.1 Repository structure verification

Check:

-   Frontend source files.
-   Frontend components.
-   Frontend pages.
-   Frontend services.
-   Frontend types.
-   Java source packages.
-   Java resources.
-   Java tests.
-   Python engine folders.
-   Python tests.
-   Dataset folders.
-   Scripts.
-   Documentation.
-   Configuration files.

Identify:

-   Missing required files.
-   Duplicate modules.
-   Empty placeholder files.
-   Broken imports.
-   Incorrect paths.
-   Unused files.
-   Untracked files.
-   Unexpected generated files.
-   Missing dependencies.
-   Inconsistent naming.

Do not delete files just because they appear unused.

Inspect references first.

### 13.2 Python verification

For every Python engine:

-   Verify package imports.
-   Verify public functions.
-   Verify FastAPI route registration.
-   Verify Pydantic schemas.
-   Verify requirements.
-   Verify virtual environment setup.
-   Run pytest.
-   Run Ruff.
-   Check import errors.
-   Check runtime exceptions.
-   Check response schemas.

Run the checks independently for all four engines.

### 13.3 Java verification

Check:

-   Maven dependency resolution.
-   Java compilation.
-   DTO validation.
-   Controller mappings.
-   Service configuration.
-   HTTP clients.
-   Timeout handling.
-   Exception handling.
-   Test configuration.

Run:

``` bash
mvn test
```

Also run the production package build.

### 13.4 Frontend verification

Check:

-   Broken imports.
-   Missing components.
-   Incorrect routes.
-   TypeScript errors.
-   Strict mode violations.
-   API client errors.
-   Unused dependencies.
-   Console errors.
-   Responsive layout.
-   Chart rendering.
-   Loading and error states.

Run:

``` bash
npm run lint
npx tsc --noEmit
npm test -- --run
npm run build
```

Use the actual package scripts where available.

### 13.5 Cross-layer verification

Verify the complete data flow:

React\
→ Java\
→ Python\
→ Scientific Engine\
→ Python\
→ Java\
→ React

Check that:

-   Request field names match.
-   Response field names match.
-   Numeric types are compatible.
-   Null values are handled.
-   Errors are propagated correctly.
-   Timeout behavior is correct.
-   No module returns fake success.
-   No page displays stale hardcoded data.

------------------------------------------------------------------------

## 14. TESTING AND BUG FIXING

Do not stop after writing code.

Run tests, observe failures, investigate root causes, fix them, and run
the tests again.

### Required test categories

**Unit tests:** Test scientific calculations independently.

**API tests:** Test every FastAPI endpoint.

**Java tests:** Test gateway behavior and error mapping.

**Frontend tests:** Test page rendering, forms, loading states, API
interactions and error handling.

**Integration tests:** Test communication between all layers.

**End-to-end smoke tests:** Run the complete application.

### Important edge cases

Test:

-   Empty input.
-   Malformed FASTA.
-   Invalid DNA characters.
-   Extremely large sequence.
-   Invalid numeric parameters.
-   Zero or negative values.
-   Missing optional fields.
-   Missing required fields.
-   Python service unavailable.
-   Java timeout.
-   Malformed Python response.
-   Empty simulation result.
-   One-generation simulation.
-   Very small population.
-   Zero rescue individuals.
-   Rescue generation outside simulation range.
-   Empty habitat dataset.
-   One-cell habitat grid.
-   Invalid environmental weights.
-   Missing environmental values.
-   Repeated random seed.
-   Different random seeds.

Fix reproducible defects.

Do not hide failures by weakening tests or silently skipping them.

If a test is invalid, explain why and replace it with a correct test.

------------------------------------------------------------------------

## 15. PERFORMANCE AND BENCHMARKING

Measure actual execution times.

Required performance checks:

-   Genomics sequence analysis.
-   CRISPR guide and reference scanning.
-   Population simulation.
-   Rewilding habitat grid.

For Population:

Default 12-founder, 50-generation workload should complete within 10
seconds on the development machine.

For other engines, report actual measurements rather than inventing
targets.

Record:

-   Input size.
-   Simulation parameters.
-   Number of records.
-   Number of generations.
-   Number of loci.
-   Number of replicates.
-   Grid dimensions.
-   Execution time.

Keep engine runtime separate from gateway round-trip time.

------------------------------------------------------------------------

## 16. SECURITY AND ROBUSTNESS

This is a local hackathon prototype, but basic application safety is
still required.

Check:

-   File upload size limits.
-   FASTA input limits.
-   Input validation.
-   Request size.
-   Error message leakage.
-   Unsafe path construction.
-   Environment-specific configuration.
-   Hardcoded secrets.
-   Dependency consistency.
-   Unexpected network calls.

Do not add authentication or a database.

Do not expose internal stack traces to the frontend.

------------------------------------------------------------------------

## 17. DEMO-READY USER EXPERIENCE

The system must be easy to demonstrate to hackathon judges.

Create one reliable demonstration workflow per module.

### Demo 1 --- Comparative Genomics

-   Load two example FASTA sequences.
-   Run alignment.
-   Display identity and conserved regions.
-   Show variants with coordinates.

### Demo 2 --- CRISPR Safety

-   Enter DNA sequence.
-   Generate guide candidates.
-   Supply a reference sequence.
-   Show off-target findings.
-   Explain computational limitations.

### Demo 3 --- Genetic Rescue

-   Configure 12 founders.
-   Run 50 generations.
-   Compare no-rescue and rescue scenarios.
-   Display heterozygosity and inbreeding trends.
-   Show repeated-run quasi-extinction estimate and confidence interval.

### Demo 4 --- Ecological Rewilding

-   Load the synthetic habitat dataset.
-   Run current scenario.
-   Apply +2.5°C warming.
-   Display side-by-side heatmaps.
-   Show suitability changes and recommendations.

Every demo must work from the actual UI.

No manual editing of backend output should be necessary.

Provide sensible sample data or example inputs clearly labelled as
sample data.

------------------------------------------------------------------------

## 18. DOCUMENTATION AND FINAL PROJECT STRUCTURE

Update the README with:

-   Project overview.
-   Architecture diagram.
-   Technology stack.
-   Folder structure.
-   Installation instructions.
-   Environment requirements.
-   Python engine setup.
-   Java startup.
-   Frontend startup.
-   API endpoint documentation.
-   Sample API requests.
-   Testing commands.
-   Benchmarking instructions.
-   Scientific assumptions.
-   Scientific limitations.
-   Demo instructions.

Create:

`docs/DEMO_SCRIPT.md`

Include a concise judge-facing demonstration sequence.

Create:

`scripts/smoke_test.py`

It should verify the health and basic availability of all four engines
and the Java gateway where practical.

Create a final verification report:

`docs/FINAL_VERIFICATION_REPORT.md`

Include:

-   Files inspected.
-   Files created.
-   Files modified.
-   Tests executed.
-   Tests passed.
-   Tests failed.
-   Bugs found.
-   Bugs fixed.
-   Remaining limitations.
-   Actual benchmark results.
-   Startup instructions.

Do not claim tests passed unless you actually ran them.

------------------------------------------------------------------------

## 19. FINAL CLEANUP AND ZIP PREPARATION

Before final delivery:

1.  Verify the Git working tree.
2.  Check that all necessary source files exist.
3.  Check that all dependencies are documented.
4.  Check that tests are included.
5.  Check that sample datasets are included.
6.  Check that README instructions are accurate.
7.  Check that no secrets or private credentials are included.
8.  Check that no unnecessary temporary files are included.

Do not include:

-   `node_modules`
-   Python `.venv` directories
-   Java `target` build output
-   Temporary cache directories
-   Local environment secrets
-   Unnecessary logs

Prepare a clean source ZIP only after the complete project passes the
final verification sweep.

Do not delete the original working project.

------------------------------------------------------------------------

## 20. STRICT DEVELOPMENT WORKFLOW

Work in the following sequence.

### PHASE 0 --- SAFETY AND BASELINE

-   Inspect Git status.
-   Inspect repository structure.
-   Run existing tests.
-   Record baseline results.
-   Identify existing failures.
-   Protect uncommitted work.

Do not start implementation before this audit.

### PHASE 1 --- POPULATION GENETICS

-   Inspect current stub.
-   Design scientific model.
-   Implement simulator and metrics.
-   Add tests.
-   Run performance test.
-   Upgrade existing frontend.
-   Extend Java DTO only as needed.
-   Verify complete API flow.

### PHASE 2 --- ECOLOGICAL REWILDING

-   Inspect current stub.
-   Design scoring model.
-   Implement habitat dataset.
-   Implement current and future climate scenarios.
-   Add tests.
-   Implement heatmaps.
-   Extend Java DTO only as needed.
-   Verify complete API flow.

### PHASE 3 --- P1 IMPROVEMENTS

-   Habitat ranking.
-   Conservation recommendations.
-   Population allelic diversity.
-   Quick simulation mode.
-   Genomics variant highlighting.
-   CSV export.

Only implement these after P0 is stable.

### PHASE 4 --- FULL SYSTEM INTEGRATION

Verify all four scientific engines.

Verify Java gateway.

Verify frontend navigation and all module pages.

Verify benchmark data.

### PHASE 5 --- FULL QA AND BUG FIXING

Run all tests.

Run all builds.

Run integration tests.

Run smoke tests.

Fix all reproducible issues.

Repeat verification after fixes.

### PHASE 6 --- PRESENTATION AND FINALIZATION

-   Polish UI.
-   Verify responsive behavior.
-   Verify all demo workflows.
-   Finalize README.
-   Finalize demo script.
-   Generate verification report.
-   Prepare clean ZIP.

------------------------------------------------------------------------

## 21. WORKING RULES --- VERY IMPORTANT

1.  Do not build a new project.
2.  Do not replace the current architecture.
3.  Do not rewrite working Genomics code unnecessarily.
4.  Do not rewrite Yash's CRISPR engine.
5.  Do not use fake scientific data without labelling it.
6.  Do not hardcode chart results.
7.  Do not invent benchmark numbers.
8.  Do not silently ignore errors.
9.  Do not disable tests to make the project appear successful.
10. Do not change the API response envelope.
11. Do not break existing pages.
12. Do not add unnecessary dependencies.
13. Do not create duplicate files or duplicate APIs.
14. Do not leave TODO placeholders in P0 functionality.
15. Do not claim completion without actual verification.

Use strict TypeScript.

Avoid `any`.

Use readable Python and Java code.

Keep functions modular and documented.

Prefer simple solutions that can be explained to judges.

If a requested scientific metric cannot be computed correctly with the
current model, explain the limitation and implement a defensible
alternative rather than fabricating a result.

------------------------------------------------------------------------

## 22. COMMUNICATION WITH HARSH

I am Harsh, the project lead.

I want you to work directly in the existing local workspace.

Do not ask me to manually create files that you can safely create
yourself.

Automatically inspect the project, identify required folders, create
missing files, update necessary files, and verify your changes.

Before each major phase:

-   Briefly explain what you found.
-   Explain what you will modify.
-   Identify any important risks.

After each phase:

-   List modified files.
-   Explain what was implemented.
-   Show actual commands executed.
-   Show actual test results.
-   List unresolved issues.

If something is already working, preserve it.

If something is broken, identify the root cause and fix it.

If you cannot execute a check because a dependency or environment is
missing, explicitly report that limitation. Do not mark it as passed.

Do not stop at code generation.

------------------------------------------------------------------------

## 23. FINAL ACCEPTANCE CRITERIA

The project is ready only when all applicable criteria below are
verified.

### Scientific functionality

-   Comparative Genomics produces real alignment and variant results.
-   CRISPR produces real guide and off-target analysis.
-   Population produces real multi-generation simulations.
-   Genetic rescue is actually represented in the model.
-   Rewilding produces real computed suitability scores.
-   +2.5°C scenario produces a recalculated result.
-   Assumptions and limitations are visible.

### Backend functionality

-   All four Python engines start.
-   All required FastAPI endpoints work.
-   Java gateway connects to all four engines.
-   Errors map correctly.
-   Health endpoint reports actual service availability.
-   Benchmark endpoint records actual runs.

### Frontend functionality

-   All six pages work.
-   All navigation works.
-   All forms submit correctly.
-   All charts display actual data.
-   Loading and error states work.
-   No broken controls.
-   Responsive layout works.

### Quality assurance

-   Python tests pass.
-   Java tests pass.
-   Frontend tests pass.
-   TypeScript passes.
-   Lint passes.
-   Production build passes.
-   Integration smoke tests pass.
-   No known reproducible critical or high-severity defects remain.

### Presentation

-   Sample workflows work.
-   UI is clean and understandable.
-   Scientific limitations are disclosed.
-   README is accurate.
-   Demo script is ready.
-   Final verification report is complete.

------------------------------------------------------------------------

## 24. YOUR FIRST ACTION

Do not immediately start generating code.

Start with:

**PHASE 0 --- COMPLETE EXISTING PROJECT AUDIT AND BASELINE
VERIFICATION.**

Inspect the local workspace and report:

1.  Actual project folder structure.
2.  Current Git branch and commit.
3.  Current uncommitted changes.
4.  Existing working modules.
5.  Existing stub modules.
6.  Missing or broken files.
7.  Test baseline.
8.  Build baseline.
9.  Dependency and environment issues.
10. Exact implementation plan.

Then proceed phase by phase.

**FINAL GOAL: Deliver a complete, reliable, scientifically transparent,
fully integrated, tested, clean, simple-to-use and judge-ready GENETIC
RESCUE OS --- built inside the existing project, not as a replacement.**
