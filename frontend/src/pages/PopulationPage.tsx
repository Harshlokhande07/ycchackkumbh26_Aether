import { useState, type FormEvent } from 'react';
import {
  DemoBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
} from '../components/StatusStates';
import { simulatePopulation } from '../services/api';
import type { ApiEnvelope, PopulationData } from '../types/api';

export function PopulationPage() {
  const [founders, setFounders] = useState(12);
  const [generations, setGenerations] = useState(50);
  const [replicates, setReplicates] = useState(100);
  const [seed, setSeed] = useState(42);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiEnvelope<PopulationData> | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (founders < 2 || founders > 1000 || generations < 1 || generations > 500) {
      setError('Founders must be between 2 and 1000, and generations between 1 and 500.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await simulatePopulation({
        founders,
        generations,
        replicates,
        seed,
      });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Population simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 03 · Population Rescue"
        title="Genetic Rescue Simulator"
        description="Simulate heterozygosity, inbreeding coefficient (F), population trajectory, and extinction probability under random mating vs. genetic rescue."
        badge={result?.data.demo ? <DemoBadge /> : undefined}
      />

      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        className="mb-8 space-y-5 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="pop-founders" className="mb-1.5 block text-sm font-medium text-ink">
              Founders (2–1000)
            </label>
            <input
              id="pop-founders"
              type="number"
              value={founders}
              onChange={(e) => setFounders(Number(e.target.value))}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label htmlFor="pop-generations" className="mb-1.5 block text-sm font-medium text-ink">
              Generations (1–500)
            </label>
            <input
              id="pop-generations"
              type="number"
              value={generations}
              onChange={(e) => setGenerations(Number(e.target.value))}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label htmlFor="pop-replicates" className="mb-1.5 block text-sm font-medium text-ink">
              Replicates
            </label>
            <input
              id="pop-replicates"
              type="number"
              min={1}
              max={1000}
              value={replicates}
              onChange={(e) => setReplicates(Number(e.target.value))}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label htmlFor="pop-seed" className="mb-1.5 block text-sm font-medium text-ink">
              Random Seed
            </label>
            <input
              id="pop-seed"
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-sidebar px-6 py-2.5 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-accent disabled:opacity-50"
          >
            {loading ? 'Simulating...' : 'Run Simulation'}
          </button>
        </div>
      </form>

      {loading && <LoadingState message="Running stochastic rescue replicates..." />}
      {!loading && error && <ErrorBanner message={error} />}
      {!loading && !error && !result && (
        <EmptyState
          title="Simulation Not Run"
          description="Configure founders, generations, and seed above, then click Run Simulation."
        />
      )}
      {!loading && !error && result && (
        <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-ink">Rescue Outcomes</h2>
            <div className="flex items-center gap-3">
              {result.data.demo && <DemoBadge />}
              <span className="font-mono text-xs text-ink-muted">
                Seed {result.data.seed} · {result.execution_time_ms} ms
              </span>
            </div>
          </div>
          {result.data.note && (
            <p className="text-sm text-ink-secondary">{result.data.note}</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-surface-muted p-4">
              <p className="text-xs text-ink-muted">Random Mating Extinction Prob.</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.random_mating.extinction_probability}
              </p>
            </div>
            <div className="rounded-xl bg-surface-muted p-4">
              <p className="text-xs text-ink-muted">Genetic Rescue Extinction Prob.</p>
              <p className="mt-1 font-mono text-xl font-semibold text-accent">
                {result.data.genetic_rescue.extinction_probability}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
