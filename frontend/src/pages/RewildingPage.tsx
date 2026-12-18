import { ChevronDown, ChevronRight, FlaskConical } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DemoBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  PrimaryButton,
} from '../components/StatusStates';
import { BotanicalLeafMotif, TigerSilhouette } from '../components/WildlifeMotifs';
import { useRunHistory } from '../context/RunHistoryContext';
import { simulateRewilding } from '../services/api';
import type { ApiEnvelope, RewildingData, RewildingScenarioResult } from '../types/api';

function isScenarioObject(val: unknown): val is RewildingScenarioResult {
  return typeof val === 'object' && val !== null && !Array.isArray(val) && 'overall' in val;
}

function cellCategory(score: number): 'Low' | 'Moderate' | 'High' {
  if (score >= 70) {
    return 'High';
  }
  if (score >= 40) {
    return 'Moderate';
  }
  return 'Low';
}

function cellColorClass(score: number): string {
  if (score >= 70) {
    return 'bg-accent-soft text-status-up border-status-up/30';
  }
  if (score >= 40) {
    return 'bg-sand text-ink border-line';
  }
  return 'bg-canvas text-ink-muted border-line';
}

function GridHeatmap({
  title,
  matrix,
  cols,
}: {
  title: string;
  matrix: number[][];
  cols: number;
}) {
  const showNumbers = matrix.length <= 10 && cols <= 12;

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif text-xl font-medium text-ink">{title}</h3>
        <span className="font-mono text-xs text-ink-muted">
          {matrix.length} × {cols} synthetic grid
        </span>
      </div>

      <div
        role="grid"
        aria-label={title}
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {matrix.map((row, rIdx) =>
          row.map((score, cIdx) => {
            const cat = cellCategory(score);
            return (
              <div
                key={`${rIdx}-${cIdx}`}
                role="gridcell"
                aria-label={`Row ${rIdx + 1}, Col ${cIdx + 1}: ${score} (${cat})`}
                title={`Cell (${rIdx}, ${cIdx}): ${score.toFixed(1)} [${cat}]`}
                className={`flex h-8 items-center justify-center rounded border font-mono text-[10px] ${cellColorClass(
                  score
                )}`}
              >
                {showNumbers ? Math.round(score) : ''}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function RewildingPage() {
  const [speciesName, setSpeciesName] = useState('Sample species');
  const [region, setRegion] = useState('Synthetic Alpine Corridor');
  const [warmingCelsius, setWarmingCelsius] = useState(2.5);
  const [rows, setRows] = useState(8);
  const [cols, setCols] = useState(10);
  const [seed, setSeed] = useState(42);

  const [showFactors, setShowFactors] = useState(false);
  const [tempC, setTempC] = useState(11.5);
  const [precipMm, setPrecipMm] = useState(650);
  const [vegIdx, setVegIdx] = useState(0.65);
  const [waterAvail, setWaterAvail] = useState(0.6);
  const [areaKm2, setAreaKm2] = useState(400);
  const [fragmentation, setFragmentation] = useState(0.3);
  const [disturbance, setDisturbance] = useState(0.25);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiEnvelope<RewildingData> | null>(null);
  const { recordRun } = useRunHistory();

  const executeSimulation = async () => {
    if (!region.trim()) {
      setError('Target region name is required.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await simulateRewilding({
        species_name: speciesName.trim() || 'Sample species',
        warming_celsius: warmingCelsius,
        region: region.trim(),
        baseline: {
          temperature_c: tempC,
          precipitation_mm: precipMm,
          vegetation_index: vegIdx,
          water_availability: waterAvail,
          habitat_area_km2: areaKm2,
          fragmentation,
          human_disturbance: disturbance,
        },
        grid: { rows, cols, seed },
      });
      setResult(response);
      recordRun(
        {
          module: 'rewilding',
          summary: `${region.trim()} (+${warmingCelsius}°C · ${response.data.suitable_area_km2} km²)`,
          executionTimeMs: response.execution_time_ms,
          demo: Boolean(response.data.demo),
        },
        { habitatSummary: `${response.data.suitable_area_km2} km² (+${warmingCelsius}°C)` }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rewilding simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void executeSimulation();
  };

  const currentScenario = result && isScenarioObject(result.data.current) ? result.data.current : null;
  const futureScenario =
    result && (result.data.warming_2_5c ?? (isScenarioObject(result.data.future) ? result.data.future : null));

  const factorChartData = useMemo(() => {
    if (!currentScenario || !futureScenario) {
      return [];
    }
    return currentScenario.factors.map((cf, i) => ({
      factor: cf.factor,
      current: cf.normalized_score,
      future: futureScenario.factors[i]?.normalized_score ?? cf.normalized_score,
    }));
  }, [currentScenario, futureScenario]);

  const isSynthetic = result?.data.provenance === 'synthetic' || result?.data.grid?.provenance === 'synthetic';

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="MODULE 04 · ECOLOGICAL REWILDING"
        title="Ecological Rewilding Digital Twin"
        description="Transparent factor-scoring sensitivity model comparing current conditions against a +2.5°C warming scenario on a seeded synthetic grid."
        badge={
          <div className="flex items-center gap-2">
            {isSynthetic && (
              <span
                data-testid="synthetic-badge"
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sand px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-ink"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                SYNTHETIC / SAMPLE DATA
              </span>
            )}
            {result?.data.demo && <DemoBadge />}
            <BotanicalLeafMotif className="hidden h-7 w-7 text-accent/70 sm:block" />
            <TigerSilhouette className="hidden h-8 w-12 text-sage/80 sm:block" />
          </div>
        }
      />

      <p className="rounded-2xl border border-line bg-sand/60 px-4 py-2.5 text-xs font-medium text-ink">
        Transparent scoring model; not a validated climate prediction or release recommendation. Grid cells are synthetic and do not represent real geography.
      </p>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <label htmlFor="rewild-species" className="block text-sm font-medium text-ink">
              Species Label
            </label>
            <input
              id="rewild-species"
              type="text"
              value={speciesName}
              onChange={(e) => setSpeciesName(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="rewild-region" className="block text-sm font-medium text-ink">
              Target Region
            </label>
            <input
              id="rewild-region"
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="rewild-warming" className="block text-sm font-medium text-ink">
              Warming Scenario (°C)
            </label>
            <input
              id="rewild-warming"
              type="number"
              step="0.1"
              min={-5}
              max={10}
              value={warmingCelsius}
              onChange={(e) => setWarmingCelsius(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="rewild-rows" className="block text-sm font-medium text-ink">
              Grid Rows (2–30)
            </label>
            <input
              id="rewild-rows"
              type="number"
              min={2}
              max={30}
              value={rows}
              onChange={(e) => setRows(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="rewild-cols" className="block text-sm font-medium text-ink">
              Grid Cols (2–30)
            </label>
            <input
              id="rewild-cols"
              type="number"
              min={2}
              max={30}
              value={cols}
              onChange={(e) => setCols(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="rewild-seed" className="block text-sm font-medium text-ink">
              Random Seed
            </label>
            <input
              id="rewild-seed"
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
          </div>
        </div>

        <div className="border-t border-line pt-4">
          <button
            type="button"
            onClick={() => setShowFactors((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary hover:text-ink"
          >
            {showFactors ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            <span>Illustrative Baseline Environmental Factors</span>
          </button>

          {showFactors && (
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
              <div className="space-y-1">
                <label htmlFor="env-temp" className="block text-xs font-medium text-ink">
                  Temp (°C)
                </label>
                <input
                  id="env-temp"
                  type="number"
                  step="0.5"
                  value={tempC}
                  onChange={(e) => setTempC(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="env-precip" className="block text-xs font-medium text-ink">
                  Precip (mm)
                </label>
                <input
                  id="env-precip"
                  type="number"
                  value={precipMm}
                  onChange={(e) => setPrecipMm(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="env-veg" className="block text-xs font-medium text-ink">
                  Vegetation (0–1)
                </label>
                <input
                  id="env-veg"
                  type="number"
                  step="0.05"
                  min={0}
                  max={1}
                  value={vegIdx}
                  onChange={(e) => setVegIdx(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="env-water" className="block text-xs font-medium text-ink">
                  Water (0–1)
                </label>
                <input
                  id="env-water"
                  type="number"
                  step="0.05"
                  min={0}
                  max={1}
                  value={waterAvail}
                  onChange={(e) => setWaterAvail(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="env-area" className="block text-xs font-medium text-ink">
                  Area (km²)
                </label>
                <input
                  id="env-area"
                  type="number"
                  value={areaKm2}
                  onChange={(e) => setAreaKm2(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="env-frag" className="block text-xs font-medium text-ink">
                  Fragm. (0–1)
                </label>
                <input
                  id="env-frag"
                  type="number"
                  step="0.05"
                  min={0}
                  max={1}
                  value={fragmentation}
                  onChange={(e) => setFragmentation(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="env-dist" className="block text-xs font-medium text-ink">
                  Disturb. (0–1)
                </label>
                <input
                  id="env-dist"
                  type="number"
                  step="0.05"
                  min={0}
                  max={1}
                  value={disturbance}
                  onChange={(e) => setDisturbance(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <PrimaryButton type="submit" loading={loading} loadingLabel="Simulating...">
            {`Simulate +${warmingCelsius}°C`}
          </PrimaryButton>
        </div>
      </form>

      {loading && <LoadingState message="Computing habitat suitability and synthetic grid..." />}
      {!loading && error && (
        <ErrorBanner
          message={error}
          onRetry={() => {
            void executeSimulation();
          }}
        />
      )}
      {!loading && !error && !result && (
        <EmptyState
          title="No habitat projection yet"
          description="Configure warming scenario, region, and grid above, then click Simulate."
        />
      )}

      {!loading && !error && result && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Current Suitability</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.comparison?.current_overall ?? currentScenario?.overall ?? '—'} / 100
              </p>
              <p className="text-xs text-ink-secondary">{currentScenario?.classification}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">+{result.data.warming_celsius}°C Suitability</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.comparison?.future_overall ?? futureScenario?.overall ?? '—'} / 100
              </p>
              <p className="text-xs text-ink-secondary">{futureScenario?.classification}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Score Difference</p>
              <p className="mt-1 font-mono text-xl font-semibold text-accent">
                {result.data.comparison
                  ? (result.data.comparison.difference > 0 ? '+' : '') +
                    result.data.comparison.difference
                  : '—'}
              </p>
              <p className="text-xs text-ink-secondary">{result.data.comparison?.direction}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Suitable Area (Future)</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.suitable_area_km2} km²
              </p>
              <p className="text-xs text-ink-secondary">
                {result.data.area_summary?.suitable_future_cells ?? 0} Moderate+ cells
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Execution Time</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.execution_time_ms} ms
              </p>
              <p className="text-xs text-ink-secondary">Seed {result.data.grid?.seed ?? seed}</p>
            </div>
          </section>

          {/* Side-by-Side Heatmaps */}
          {result.data.grid && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl font-medium text-ink">
                  Synthetic Habitat Suitability Grids
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="rounded border border-line bg-canvas px-2 py-0.5 text-ink-muted">
                    Low (0–39)
                  </span>
                  <span className="rounded border border-line bg-sand px-2 py-0.5 text-ink">
                    Moderate (40–69)
                  </span>
                  <span className="rounded border border-status-up/30 bg-accent-soft px-2 py-0.5 text-status-up">
                    High (70–100)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <GridHeatmap
                  title="Current Conditions"
                  matrix={result.data.grid.current}
                  cols={result.data.grid.cols}
                />
                <GridHeatmap
                  title={`+${result.data.warming_celsius}°C Warming Scenario`}
                  matrix={result.data.grid.future}
                  cols={result.data.grid.cols}
                />
              </div>

              {result.data.regional_change && (
                <p className="text-xs text-ink-secondary">
                  Regional shift summary: {result.data.regional_change.cells_gained} cell(s) gained suitability band,{' '}
                  {result.data.regional_change.cells_lost} lost,{' '}
                  {result.data.regional_change.cells_unchanged_suitability_band} unchanged (mean delta{' '}
                  {result.data.regional_change.mean_shift}).
                </p>
              )}
            </section>
          )}

          {/* Factor Breakdown Chart & Table */}
          {factorChartData.length > 0 && currentScenario && (
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-line bg-surface p-5">
                <h2 className="mb-3 font-serif text-xl font-medium text-ink">
                  Factor Normalized Scores
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={factorChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                      <XAxis dataKey="factor" tick={{ fontSize: 10 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="current" name="Current" fill="var(--text-muted)" />
                      <Bar
                        dataKey="future"
                        name={`+${result.data.warming_celsius}°C`}
                        fill="var(--accent-primary)"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5">
                <h2 className="mb-3 font-serif text-xl font-medium text-ink">
                  Weighted Contributions (Current)
                </h2>
                <div className="overflow-x-auto rounded-xl border border-line">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-line bg-sand/70 uppercase tracking-[0.08em] text-ink">
                      <tr>
                        <th className="px-3 py-2">Factor</th>
                        <th className="px-3 py-2 text-right">Input</th>
                        <th className="px-3 py-2 text-right">Score</th>
                        <th className="px-3 py-2 text-right">Weight</th>
                        <th className="px-3 py-2 text-right">Contrib</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {currentScenario.factors.map((f) => (
                        <tr key={f.factor}>
                          <td className="px-3 py-2 font-medium capitalize text-ink">{f.factor}</td>
                          <td className="px-3 py-2 text-right font-mono text-ink-secondary">
                            {f.input_value} {f.unit}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-ink">
                            {f.normalized_score}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-ink-muted">
                            {f.weight}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-accent">
                            {f.weighted_contribution}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* Preliminary Analysis Prompts */}
          {result.data.recommendations && result.data.recommendations.length > 0 && (
            <section className="space-y-3 rounded-2xl border border-line bg-surface p-6">
              <h2 className="font-serif text-xl font-medium text-ink">
                Preliminary Analysis Prompts (Not Ecological Advice)
              </h2>
              <ul className="space-y-2 text-xs text-ink-secondary">
                {result.data.recommendations.map((rec, i) => (
                  <li key={i} className="rounded-xl border border-line bg-canvas px-4 py-2.5">
                    <span className="font-mono font-semibold text-ink">
                      [{rec.trigger_factor} {rec.trigger_score}]
                    </span>{' '}
                    {rec.prompt}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="text-xs text-ink-muted">
            {result.data.reference_implementation ??
              'Reference implementation (Harsh), transparent simplified model.'}
          </p>
        </div>
      )}
    </div>
  );
}
