import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  DemoBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
} from '../components/StatusStates';
import { getBenchmark } from '../services/api';
import type { ApiEnvelope, BenchmarkData } from '../types/api';

export function BenchmarkPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiEnvelope<BenchmarkData> | null>(null);

  const loadBenchmark = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError(null);
      const data = await getBenchmark({ signal });
      setResult(data);
    } catch (err) {
      if (!signal?.aborted) {
        setError(err instanceof Error ? err.message : 'Unable to load benchmark report.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadBenchmark(controller.signal);
    return () => controller.abort();
  }, [loadBenchmark]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="MODULE 05 · EVALUATION & BENCHMARK"
        title="Evaluation & Benchmark Report"
        description="Aggregated execution timings, input/output sizes, reproducibility seeds, and scientific limitations across all 4 engines."
        badge={
          <button
            type="button"
            onClick={() => {
              void loadBenchmark();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-4 py-2 text-xs font-medium text-ink transition-colors duration-150 hover:bg-sand/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        }
      />

      {loading && <LoadingState message="Fetching benchmark metrics from Java gateway..." />}
      {!loading && error && (
        <ErrorBanner
          message={error}
          onRetry={() => {
            void loadBenchmark();
          }}
        />
      )}
      {!loading && !error && result && result.data.modules.length === 0 && (
        <EmptyState
          title="No runs recorded yet"
          description="Execute at least one module run to populate execution benchmarks."
        />
      )}
      {!loading && !error && result && result.data.modules.length > 0 && (
        <section className="space-y-6 rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-medium text-ink">Module Timings</h2>
            {result.data.demo && <DemoBadge />}
          </div>
          <div className="max-h-80 overflow-auto rounded-xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 border-b border-line bg-sand/70 text-xs uppercase tracking-[0.1em] text-ink">
                <tr>
                  <th className="px-4 py-2.5">Module</th>
                  <th className="px-4 py-2.5 text-right">Time (ms)</th>
                  <th className="px-4 py-2.5">Input</th>
                  <th className="px-4 py-2.5">Output</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.data.modules.map((entry) => (
                  <tr key={entry.module}>
                    <td className="px-4 py-3 font-medium capitalize text-ink">{entry.module}</td>
                    <td className="px-4 py-3 text-right font-mono text-ink-secondary">
                      {entry.execution_time_ms ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">{entry.input_summary}</td>
                    <td className="px-4 py-3 text-ink-secondary">{entry.output_summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
