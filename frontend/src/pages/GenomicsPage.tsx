import { useState, type FormEvent } from 'react';
import { FastaInput } from '../components/FastaInput';
import {
  DemoBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
} from '../components/StatusStates';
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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Genomics analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 01 · Comparative Genomics"
        title="Comparative Genomics Lab"
        description="Upload or paste two orthologous FASTA sequences to compute alignment identity and variant coordinates."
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
            <label htmlFor="species-a" className="mb-1.5 block text-sm font-medium text-ink">
              Species A
            </label>
            <input
              id="species-a"
              type="text"
              value={speciesA}
              onChange={(e) => setSpeciesA(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label htmlFor="species-b" className="mb-1.5 block text-sm font-medium text-ink">
              Species B
            </label>
            <input
              id="species-b"
              type="text"
              value={speciesB}
              onChange={(e) => setSpeciesB(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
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

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-sidebar px-6 py-2.5 text-sm font-medium text-ink-inverse transition-colors duration-150 hover:bg-accent disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Analyze Sequences'}
          </button>
        </div>
      </form>

      {loading && <LoadingState message="Aligning sequences via genomics engine..." />}
      {!loading && error && <ErrorBanner message={error} />}
      {!loading && !error && !result && (
        <EmptyState
          title="Ready for Sequence Alignment"
          description="Provide two FASTA sequences above and click Analyze Sequences to view identity and variants."
        />
      )}
      {!loading && !error && result && (
        <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-ink">Alignment Summary</h2>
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
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-surface-muted p-4">
              <p className="text-xs text-ink-muted">Identity</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.alignment.identity_percent}%
              </p>
            </div>
            <div className="rounded-xl bg-surface-muted p-4">
              <p className="text-xs text-ink-muted">Method</p>
              <p className="mt-1 font-mono text-sm font-medium text-ink">
                {result.data.alignment.method}
              </p>
            </div>
            <div className="rounded-xl bg-surface-muted p-4">
              <p className="text-xs text-ink-muted">Variants Detected</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.variants.length}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
