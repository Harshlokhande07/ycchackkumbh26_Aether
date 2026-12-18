import { ShieldAlert } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { FastaInput } from '../components/FastaInput';
import {
  DemoBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
} from '../components/StatusStates';
import { analyzeCrispr } from '../services/api';
import type { ApiEnvelope, CrisprData } from '../types/api';

export function CrisprPage() {
  const [sequence, setSequence] = useState('');
  const [reference, setReference] = useState('');
  const [pam, setPam] = useState('NGG');
  const [guideLength, setGuideLength] = useState(20);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiEnvelope<CrisprData> | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!sequence.trim() || !pam.trim()) {
      setError('Target DNA sequence and PAM motif are required.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await analyzeCrispr({
        sequence: sequence.trim(),
        reference: reference.trim() ? reference.trim() : null,
        pam: pam.trim(),
        guide_length: guideLength,
      });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CRISPR analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 02 · Multiplex CRISPR"
        title="CRISPR Safety Designer"
        description="Scan target loci for PAM sites, rank candidate guides, and inspect potential off-target mismatch coordinates."
        badge={result?.data.demo ? <DemoBadge /> : undefined}
      />

      <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-status-warn/30 bg-surface-muted px-4 py-3 text-xs font-medium text-status-warn">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        <span>
          Computational candidate ranking only — not experimental safety validation.
        </span>
      </div>

      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        className="mb-8 space-y-5 rounded-2xl border border-line bg-surface p-6"
      >
        <FastaInput
          id="crispr-sequence"
          label="Target Sequence (FASTA or raw DNA)"
          value={sequence}
          onChange={setSequence}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="crispr-reference" className="mb-1.5 block text-sm font-medium text-ink">
              Reference Sequence (optional)
            </label>
            <input
              id="crispr-reference"
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Optional genome window"
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-xs text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label htmlFor="crispr-pam" className="mb-1.5 block text-sm font-medium text-ink">
              PAM Motif
            </label>
            <input
              id="crispr-pam"
              type="text"
              value={pam}
              onChange={(e) => setPam(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <div>
            <label htmlFor="crispr-length" className="mb-1.5 block text-sm font-medium text-ink">
              Guide Length (15–30)
            </label>
            <input
              id="crispr-length"
              type="number"
              min={15}
              max={30}
              value={guideLength}
              onChange={(e) => setGuideLength(Number(e.target.value))}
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
            {loading ? 'Scanning...' : 'Design Guides'}
          </button>
        </div>
      </form>

      {loading && <LoadingState message="Scanning PAM motifs and off-targets..." />}
      {!loading && error && <ErrorBanner message={error} />}
      {!loading && !error && !result && (
        <EmptyState
          title="No Guides Ranked Yet"
          description="Enter a target DNA sequence and click Design Guides to inspect PAM sites and off-target risk."
        />
      )}
      {!loading && !error && result && (
        <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-ink">Candidate Guides</h2>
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
              <p className="text-xs text-ink-muted">PAM Sites Found</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.pam_sites.length}
              </p>
            </div>
            <div className="rounded-xl bg-surface-muted p-4">
              <p className="text-xs text-ink-muted">Ranked Guides</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.guides.length}
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
