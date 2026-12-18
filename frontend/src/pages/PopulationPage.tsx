import { useMemo, useState, type FormEvent } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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
import { useRunHistory } from '../context/RunHistoryContext';
import { simulatePopulation } from '../services/api';
import type { ApiEnvelope, PopulationData } from '../types/api';

function SeriesChartCard({
  title,
  yLabel,
  data,
}: {
  title: string;
  yLabel: string;
  data: { generation: number; randomMating: number; geneticRescue: number }[];
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <h3 className="mb-3 font-serif text-xl font-medium text-ink">{title}</h3>
      {data.length === 0 ? (
        <p className="py-10 text-center text-xs text-ink-muted">No trajectory points returned.</p>
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis
                dataKey="generation"
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                label={{ value: 'Generation', position: 'insideBottom', offset: -8, fontSize: 11 }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                label={{ value: yLabel, angle: -90, position: 'insideLeft', fontSize: 11 }}
              />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="randomMating"
                name="Random Mating"
                stroke="var(--text-muted)"
                dot={false}
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="geneticRescue"
                name="Genetic Rescue"
                stroke="var(--accent-primary)"
                dot={false}
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function PopulationPage() {
  const [founders, setFounders] = useState(12);
  const [generations, setGenerations] = useState(50);
  const [replicates, setReplicates] = useState(100);
  const [seed, setSeed] = useState(42);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiEnvelope<PopulationData> | null>(null);
  const { recordRun } = useRunHistory();

  const executeSimulation = async () => {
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
      recordRun(
        {
          module: 'population',
          summary: `${founders} founders · ${generations} gen (seed ${response.data.seed})`,
          executionTimeMs: response.execution_time_ms,
          demo: Boolean(response.data.demo),
        },
        { simulationStatus: `${founders} founders / ${generations} gen` }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Population simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void executeSimulation();
  };

  const chartSeries = useMemo(() => {
    if (!result) {
      return { het: [], inbreeding: [], popSize: [] };
    }
    const rm = result.data.random_mating;
    const gr = result.data.genetic_rescue;

    const mapSeries = (a: number[], b: number[]) =>
      a.map((val, idx) => ({
        generation: idx,
        randomMating: val,
        geneticRescue: b[idx] ?? 0,
      }));

    return {
      het: mapSeries(rm.heterozygosity, gr.heterozygosity),
      inbreeding: mapSeries(rm.inbreeding_F, gr.inbreeding_F),
      popSize: mapSeries(rm.population_size, gr.population_size),
    };
  }, [result]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="MODULE 03 · POPULATION RESCUE"
        title="Genetic Rescue Simulator"
        description="Compare random mating against structured genetic rescue across heterozygosity, inbreeding F, and extinction risk."
        badge={result?.data.demo ? <DemoBadge /> : undefined}
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="pop-founders" className="block text-sm font-medium text-ink">
              Founders (2–1000)
            </label>
            <input
              id="pop-founders"
              type="number"
              value={founders}
              onChange={(e) => setFounders(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Initial breeding population size</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="pop-generations" className="block text-sm font-medium text-ink">
              Generations (1–500)
            </label>
            <input
              id="pop-generations"
              type="number"
              value={generations}
              onChange={(e) => setGenerations(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Forward simulation horizon</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="pop-replicates" className="block text-sm font-medium text-ink">
              Replicates
            </label>
            <input
              id="pop-replicates"
              type="number"
              min={1}
              max={1000}
              value={replicates}
              onChange={(e) => setReplicates(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Monte Carlo replicates per strategy</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="pop-seed" className="block text-sm font-medium text-ink">
              Random Seed
            </label>
            <input
              id="pop-seed"
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Fixed seed for reproducible trajectories</p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <PrimaryButton type="submit" loading={loading} loadingLabel="Simulating...">
            Run Simulation
          </PrimaryButton>
        </div>
      </form>

      {loading && <LoadingState message="Running stochastic rescue replicates..." />}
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
          title="Simulation not run"
          description="Configure founders, generations, and seed above, then click Run Simulation."
        />
      )}
      {!loading && !error && result && (
        <section className="space-y-6">
          <div className="space-y-4 rounded-2xl border border-line bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-medium text-ink">Rescue Outcomes</h2>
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-canvas p-4">
                <p className="text-xs text-ink-muted">Random Mating Extinction Prob.</p>
                <p className="mt-1 font-mono text-xl font-semibold text-ink">
                  {result.data.random_mating.extinction_probability}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-canvas p-4">
                <p className="text-xs text-ink-muted">Genetic Rescue Extinction Prob.</p>
                <p className="mt-1 font-mono text-xl font-semibold text-accent">
                  {result.data.genetic_rescue.extinction_probability}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <SeriesChartCard title="Heterozygosity (H)" yLabel="H" data={chartSeries.het} />
            <SeriesChartCard
              title="Inbreeding Coefficient (F)"
              yLabel="F"
              data={chartSeries.inbreeding}
            />
            <SeriesChartCard title="Population Size (N)" yLabel="N" data={chartSeries.popSize} />
          </div>
        </section>
      )}
    </div>
  );
}
