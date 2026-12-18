import { useState, type FormEvent } from 'react';
import {
  DemoBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  PrimaryButton,
} from '../components/StatusStates';
import { useRunHistory } from '../context/RunHistoryContext';
import { simulateRewilding } from '../services/api';
import type { ApiEnvelope, RewildingData } from '../types/api';

export function RewildingPage() {
  const [warmingCelsius, setWarmingCelsius] = useState(2.5);
  const [region, setRegion] = useState('Arctic Steppe');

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
        warming_celsius: warmingCelsius,
        region: region.trim(),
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

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="MODULE 04 · ECOLOGICAL REWILDING"
        title="Ecological Rewilding Digital Twin"
        description="Evaluate current and future climate-shifted habitat suitability for reintroduction planning."
        badge={result?.data.demo ? <DemoBadge /> : undefined}
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Projected delta in °C (default +2.5°C)</p>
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
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Bioregion or reintroduction corridor</p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <PrimaryButton type="submit" loading={loading} loadingLabel="Simulating...">
            {`Simulate +${warmingCelsius}°C`}
          </PrimaryButton>
        </div>
      </form>

      {loading && <LoadingState message="Computing suitability grids..." />}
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
          description="Specify a warming scenario and region above, then click Simulate."
        />
      )}
      {!loading && !error && result && (
        <section className="space-y-6 rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-medium text-ink">Suitability Summary</h2>
            <div className="flex items-center gap-3">
              {result.data.demo && <DemoBadge />}
              <span className="font-mono text-xs text-ink-muted">
                {result.execution_time_ms} ms
              </span>
            </div>
          </div>
          {result.data.note && (
            <p className="text-sm text-ink-secondary">{result.data.note}</p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-canvas p-4">
              <p className="text-xs text-ink-muted">Suitable Area (km²)</p>
              <p className="mt-1 font-mono text-xl font-semibold text-accent">
                {result.data.suitable_area_km2}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-4">
              <p className="text-xs text-ink-muted">Unsuitable Area (km²)</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.unsuitable_area}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
