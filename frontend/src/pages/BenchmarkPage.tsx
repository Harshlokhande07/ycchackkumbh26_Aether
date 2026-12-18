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
    <div>
      <PageHeader
        eyebrow="Module 05 · Evaluation"
        title="Evaluation & Benchmark Report"
        description="Aggregated execution timings, input/output sizes, reproducibility seeds, and scientific limitations across all 4 engines."
        badge={
          <button
            type="button"
            onClick={() => {
              void loadBenchmark();
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-sidebar px-4 py-2 text-xs font-medium text-ink-inverse transition-colors duration-150 hover:bg-accent"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Report
          </button>
        }
      />

      {loading && <LoadingState message="Fetching benchmark metrics from Java gateway..." />}
      {!loading && error && <ErrorBanner message={error} />}
      {!loading && !error && result && result.data.modules.length === 0 && (
        <EmptyState
          title="No Runs Recorded Yet"
          description="Execute at least one module run to populate execution benchmarks."
        />
      )}
      {!loading && !error && result && result.data.modules.length > 0 && (
        <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-ink">Module Timings</h2>
            {result.data.demo && <DemoBadge />}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase text-ink-muted">
                <tr>
                  <th className="py-2.5 pr-4">Module</th>
                  <th className="py-2.5 pr-4">Time (ms)</th>
                  <th className="py-2.5 pr-4">Input</th>
                  <th className="py-2.5">Output</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.data.modules.map((entry) => (
                  <tr key={entry.module}>
                    <td className="py-3 pr-4 font-medium capitalize text-ink">{entry.module}</td>
                    <td className="py-3 pr-4 font-mono text-ink-secondary">
                      {entry.execution_time_ms ?? '—'}
                    </td>
                    <td className="py-3 pr-4 text-ink-secondary">{entry.input_summary}</td>
                    <td className="py-3 text-ink-secondary">{entry.output_summary}</td>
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
