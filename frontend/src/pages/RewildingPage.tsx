import { useState, type FormEvent } from 'react';
import {
  DemoBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
} from '../components/StatusStates';
import { simulateRewilding } from '../services/api';
import type { ApiEnvelope, RewildingData } from '../types/api';

export function RewildingPage() {
  const [warmingCelsius, setWarmingCelsius] = useState(2.5);
  const [region, setRegion] = useState('Arctic Steppe');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiEnvelope<RewildingData> | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rewilding simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 04 · Ecological Rewilding"
        title="Ecological Rewilding Digital Twin"
        description="Evaluate current vs. climate-shifted habitat suitability grids for species reintroduction."
        badge={result?.data.demo ? <DemoBadge /> : undefined}
      />

      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        className="mb-8 space-y-5 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rewild-warming" className="mb-1.5 block text-sm font-medium text-ink">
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
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label htmlFor="rewild-region" className="mb-1.5 block text-sm font-medium text-ink">
              Target Region
            </label>
            <input
              id="rewild-region"
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-sidebar px-6 py-2.5 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-accent disabled:opacity-50"
          >
            {loading ? 'Projecting...' : 'Simulate Habitat'}
          </button>
        </div>
      </form>

      {loading && <LoadingState message="Computing suitability grids..." />}
      {!loading && error && <ErrorBanner message={error} />}
      {!loading && !error && !result && (
        <EmptyState
          title="No Habitat Projection Yet"
          description="Specify a warming scenario and region, then click Simulate Habitat."
        />
      )}
      {!loading && !error && result && (
        <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-ink">Suitability Summary</h2>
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
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-surface-muted p-4">
              <p className="text-xs text-ink-muted">Suitable Area (km²)</p>
              <p className="mt-1 font-mono text-xl font-semibold text-accent">
                {result.data.suitable_area_km2}
              </p>
            </div>
            <div className="rounded-xl bg-surface-muted p-4">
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
