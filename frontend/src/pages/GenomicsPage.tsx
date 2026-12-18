import { useState, type FormEvent } from 'react';
import { FastaInput } from '../components/FastaInput';
import {
  DemoBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  PrimaryButton,
} from '../components/StatusStates';
import { useRunHistory } from '../context/RunHistoryContext';
import { analyzeGenomics } from '../services/api';
import type { ApiEnvelope, GenomicsData } from '../types/api';

export function GenomicsPage() {
  const [speciesA, setSpeciesA] = useState('Mammuthus primigenius');
  const [speciesB, setSpeciesB] = useState('Elephas maximus');
  const [sequenceA, setSequenceA] = useState('');
  const [sequenceB, setSequenceB] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiEnvelope<GenomicsData> | null>(null);
  const { recordRun } = useRunHistory();

  const executeAnalysis = async () => {
    if (!speciesA.trim() || !speciesB.trim() || !sequenceA.trim() || !sequenceB.trim()) {
      setError('Both species names and both FASTA sequences are required.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await analyzeGenomics({
        species_a: speciesA.trim(),
        species_b: speciesB.trim(),
        sequence_a: sequenceA.trim(),
        sequence_b: sequenceB.trim(),
      });
      setResult(response);
      recordRun(
        {
          module: 'genomics',
          summary: `${speciesA.trim()} vs ${speciesB.trim()} (${response.data.variants.length} variants)`,
          executionTimeMs: response.execution_time_ms,
          demo: Boolean(response.data.demo),
        },
        { sequencesAnalyzed: 2 }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Genomics analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void executeAnalysis();
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="MODULE 01 · COMPARATIVE GENOMICS"
        title="Comparative Genomics Lab"
        description="Align two orthologous FASTA sequences to inspect sequence identity and variant coordinates."
        badge={result?.data.demo ? <DemoBadge /> : undefined}
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="species-a" className="block text-sm font-medium text-ink">
              Species A
            </label>
            <input
              id="species-a"
              type="text"
              value={speciesA}
              onChange={(e) => setSpeciesA(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Reference or extinct lineage name</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="species-b" className="block text-sm font-medium text-ink">
              Species B
            </label>
            <input
              id="species-b"
              type="text"
              value={speciesB}
              onChange={(e) => setSpeciesB(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Extant comparator species name</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FastaInput
            id="sequence-a"
            label="FASTA Sequence A"
            value={sequenceA}
            onChange={setSequenceA}
          />
          <FastaInput
            id="sequence-b"
            label="FASTA Sequence B"
            value={sequenceB}
            onChange={setSequenceB}
          />
        </div>

        <div className="flex justify-end pt-2">
          <PrimaryButton type="submit" loading={loading} loadingLabel="Analyzing...">
            Analyze Sequences
          </PrimaryButton>
        </div>
      </form>

      {loading && <LoadingState message="Aligning sequences via genomics engine..." />}
      {!loading && error && (
        <ErrorBanner
          message={error}
          onRetry={() => {
            void executeAnalysis();
          }}
        />
      )}
      {!loading && !error && !result && (
        <EmptyState
          title="Ready for sequence alignment"
          description="Provide two FASTA sequences above and click Analyze Sequences to view identity and variants."
        />
      )}
      {!loading && !error && result && (
        <section className="space-y-6 rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-medium text-ink">Alignment &amp; Variants</h2>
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-canvas p-4">
              <p className="text-xs text-ink-muted">Identity</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.alignment.identity_percent}%
              </p>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-4">
              <p className="text-xs text-ink-muted">Method</p>
              <p className="mt-1 font-mono text-sm font-medium text-ink">
                {result.data.alignment.method}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-4">
              <p className="text-xs text-ink-muted">Variants Detected</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.variants.length}
              </p>
            </div>
          </div>

          <div className="max-h-72 overflow-auto rounded-xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 border-b border-line bg-sand/70 text-xs uppercase tracking-[0.1em] text-ink">
                <tr>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5 text-right">Position</th>
                  <th className="px-4 py-2.5">Ref</th>
                  <th className="px-4 py-2.5">Alt</th>
                  <th className="px-4 py-2.5">Annotation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.data.variants.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-xs text-ink-muted">
                      No variants returned.
                    </td>
                  </tr>
                ) : (
                  result.data.variants.map((v, idx) => (
                    <tr key={`${v.type}-${v.position}-${idx}`}>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink">{v.type}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs text-ink-secondary">
                        {v.position}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink">{v.ref}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink">{v.alt}</td>
                      <td className="px-4 py-2.5 text-xs text-ink-secondary">{v.annotation}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
