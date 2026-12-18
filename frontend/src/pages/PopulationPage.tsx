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
import { DeerSilhouette } from '../components/WildlifeMotifs';
import { useRunHistory } from '../context/RunHistoryContext';
import { simulatePopulation } from '../services/api';
import type {
  ApiEnvelope,
  ExtinctionProbabilityDetail,
  PopulationData,
  PopulationSeries,
} from '../types/api';

function extractExtinctionProb(series: PopulationSeries): ExtinctionProbabilityDetail {
  const raw = series.extinction_probability;
  if (typeof raw === 'number') {
    return {
      value: raw,
      ci_low: raw,
      ci_high: raw,
      replicates: 1,
      threshold: 2,
      method: 'proportion',
    };
  }
  return raw;
}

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
  const [replicates, setReplicates] = useState(20);
  const [seed, setSeed] = useState(42);
  const [loci, setLoci] = useState(50);
  const [rescueGen, setRescueGen] = useState(10);
  const [migrants, setMigrants] = useState(4);
  const [donorDiversity, setDonorDiversity] = useState(0.5);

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
        loci,
        rescue: {
          generation: rescueGen,
          migrants,
          donor_diversity: donorDiversity,
          migrants_reproduce: true,
        },
      });
      setResult(response);
      recordRun(
        {
          module: 'population',
          summary: `${founders} founders · ${generations} gen · ${replicates} reps (seed ${response.data.seed})`,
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
      return { het: [], inbreeding: [], popSize: [], allelic: [] };
    }
    const rm = result.data.random_mating;
    const gr = result.data.genetic_rescue;

    if (rm.generation_data && gr.generation_data) {
      return {
        het: rm.generation_data.map((r, i) => ({
          generation: r.generation,
          randomMating: r.ho,
          geneticRescue: gr.generation_data?.[i]?.ho ?? 0,
        })),
        inbreeding: rm.generation_data.map((r, i) => ({
          generation: r.generation,
          randomMating: r.f,
          geneticRescue: gr.generation_data?.[i]?.f ?? 0,
        })),
        popSize: rm.generation_data.map((r, i) => ({
          generation: r.generation,
          randomMating: r.n,
          geneticRescue: gr.generation_data?.[i]?.n ?? 0,
        })),
        allelic: rm.generation_data.map((r, i) => ({
          generation: r.generation,
          randomMating: r.allelic_diversity,
          geneticRescue: gr.generation_data?.[i]?.allelic_diversity ?? 0,
        })),
      };
    }

    const mapFlat = (a: number[], b: number[]) =>
      a.map((val, idx) => ({
        generation: idx,
        randomMating: val,
        geneticRescue: b[idx] ?? 0,
      }));

    return {
      het: mapFlat(rm.heterozygosity, gr.heterozygosity),
      inbreeding: mapFlat(rm.inbreeding_F, gr.inbreeding_F),
      popSize: mapFlat(rm.population_size, gr.population_size),
      allelic: [],
    };
  }, [result]);

  const rmExt = result ? extractExtinctionProb(result.data.random_mating) : null;
  const grExt = result ? extractExtinctionProb(result.data.genetic_rescue) : null;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="MODULE 03 · POPULATION RESCUE"
        title="Genetic Rescue Simulator"
        description="Diploid biallelic pedigree simulator comparing isolated random mating against structured genetic rescue."
        badge={
          <div className="flex items-center gap-3">
            {result?.data.demo && <DemoBadge />}
            <DeerSilhouette className="hidden h-9 w-11 text-accent/70 sm:block" />
          </div>
        }
      />

      <p className="rounded-2xl border border-line bg-sand/60 px-4 py-2.5 text-xs font-medium text-ink">
        Simplified simulation; not a survival prediction. Quick mode defaults to 20 replicates for interactive speed (set 100 for full benchmark).
      </p>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <label htmlFor="pop-founders" className="block text-sm font-medium text-ink">
              Founders (2–1000)
            </label>
            <input
              id="pop-founders"
              type="number"
              value={founders}
              onChange={(e) => setFounders(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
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
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="pop-replicates" className="block text-sm font-medium text-ink">
              Replicates (1–1000)
            </label>
            <input
              id="pop-replicates"
              type="number"
              min={1}
              max={1000}
              value={replicates}
              onChange={(e) => setReplicates(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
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
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="pop-loci" className="block text-sm font-medium text-ink">
              Genetic Loci (1–500)
            </label>
            <input
              id="pop-loci"
              type="number"
              min={1}
              max={500}
              value={loci}
              onChange={(e) => setLoci(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="pop-rescue-gen" className="block text-sm font-medium text-ink">
              Rescue Generation
            </label>
            <input
              id="pop-rescue-gen"
              type="number"
              min={1}
              max={500}
              value={rescueGen}
              onChange={(e) => setRescueGen(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="pop-migrants" className="block text-sm font-medium text-ink">
              Introduced Migrants
            </label>
            <input
              id="pop-migrants"
              type="number"
              min={0}
              max={100}
              value={migrants}
              onChange={(e) => setMigrants(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="pop-diversity" className="block text-sm font-medium text-ink">
              Donor Diversity (0–1)
            </label>
            <input
              id="pop-diversity"
              type="number"
              step="0.1"
              min={0}
              max={1}
              value={donorDiversity}
              onChange={(e) => setDonorDiversity(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <PrimaryButton type="submit" loading={loading} loadingLabel="Simulating...">
            Run Simulation
          </PrimaryButton>
        </div>
      </form>

      {loading && <LoadingState message="Running stochastic pedigree replicates..." />}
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
          description="Configure founders, generations, and rescue parameters above, then click Run Simulation."
        />
      )}

      {!loading && !error && result && (
        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-medium text-ink">Rescue Outcomes</h2>
              <div className="flex items-center gap-3">
                {result.data.demo && <DemoBadge />}
                <span className="font-mono text-xs text-ink-muted">
                  Seed {result.data.seed} · {result.execution_time_ms} ms
                </span>
              </div>
            </div>

            {rmExt && grExt && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-canvas p-4">
                  <p className="text-xs text-ink-muted">Random Mating Quasi-Extinction</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-ink">
                    {(rmExt.value * 100).toFixed(1)}%
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-ink-muted">
                    95% Wilson CI: [{(rmExt.ci_low * 100).toFixed(1)}%, {(rmExt.ci_high * 100).toFixed(1)}%]
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-4">
                  <p className="text-xs text-ink-muted">Genetic Rescue Quasi-Extinction</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-accent">
                    {(grExt.value * 100).toFixed(1)}%
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-ink-muted">
                    95% Wilson CI: [{(grExt.ci_low * 100).toFixed(1)}%, {(grExt.ci_high * 100).toFixed(1)}%]
                  </p>
                </div>
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SeriesChartCard title="Population Size (N)" yLabel="N" data={chartSeries.popSize} />
            <SeriesChartCard title="Observed Heterozygosity (Ho)" yLabel="Ho" data={chartSeries.het} />
            <SeriesChartCard
              title="Pedigree Inbreeding (F)"
              yLabel="F"
              data={chartSeries.inbreeding}
            />
            <SeriesChartCard
              title="Allelic Diversity"
              yLabel="Alleles/Locus"
              data={chartSeries.allelic}
            />
          </div>

          {result.data.comparison && result.data.comparison.length > 0 && (
            <section className="space-y-3 rounded-2xl border border-line bg-surface p-6">
              <h2 className="font-serif text-2xl font-medium text-ink">
                Final Generation Comparison
              </h2>
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line bg-sand/70 text-xs uppercase tracking-[0.1em] text-ink">
                    <tr>
                      <th className="px-4 py-2.5">Metric</th>
                      <th className="px-4 py-2.5 text-right">Random Mating</th>
                      <th className="px-4 py-2.5 text-right">Genetic Rescue</th>
                      <th className="px-4 py-2.5 text-right">Difference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {result.data.comparison.map((row) => (
                      <tr key={row.metric}>
                        <td className="px-4 py-2.5 font-medium text-ink">{row.metric}</td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs text-ink-secondary">
                          {row.random_mating}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs text-ink">
                          {row.genetic_rescue}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs text-accent">
                          {row.difference > 0 ? `+${row.difference}` : row.difference}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
