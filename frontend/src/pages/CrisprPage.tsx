import { ShieldAlert } from 'lucide-react';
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
  const { recordRun } = useRunHistory();

  const executeAnalysis = async () => {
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
      recordRun(
        {
          module: 'crispr',
          summary: `${response.data.guides.length} guides evaluated (PAM ${pam.trim()})`,
          executionTimeMs: response.execution_time_ms,
          demo: Boolean(response.data.demo),
        },
        { guidesEvaluated: response.data.guides.length }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CRISPR analysis failed.');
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
        eyebrow="MODULE 02 · MULTIPLEX CRISPR"
        title="CRISPR Safety Designer"
        description="Scan target loci for PAM sites, rank candidate guides, and inspect off-target mismatch coordinates."
        badge={result?.data.demo ? <DemoBadge /> : undefined}
      />

      <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-sand/70 px-4 py-3 text-xs font-medium text-ink">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        <span>Computational candidate ranking only — not experimental safety validation.</span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-line bg-surface p-6"
      >
        <FastaInput
          id="crispr-sequence"
          label="Target Sequence"
          value={sequence}
          onChange={setSequence}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <label htmlFor="crispr-reference" className="block text-sm font-medium text-ink">
              Reference Sequence (optional)
            </label>
            <input
              id="crispr-reference"
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Optional off-target reference window"
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-xs text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">
              Used for off-target mismatch scanning when provided.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="crispr-pam" className="block text-sm font-medium text-ink">
              PAM Motif
            </label>
            <input
              id="crispr-pam"
              type="text"
              value={pam}
              onChange={(e) => setPam(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Default SpCas9 motif: NGG</p>
          </div>

          <div className="space-y-2">
            <label htmlFor="crispr-length" className="block text-sm font-medium text-ink">
              Guide Length (15–30)
            </label>
            <input
              id="crispr-length"
              type="number"
              min={15}
              max={30}
              value={guideLength}
              onChange={(e) => setGuideLength(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Protospacer length in base pairs</p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <PrimaryButton type="submit" loading={loading} loadingLabel="Analyzing...">
            Analyze CRISPR
          </PrimaryButton>
        </div>
      </form>

      {loading && <LoadingState message="Scanning PAM motifs and off-targets..." />}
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
          title="No guides ranked yet"
          description="Enter a target DNA sequence and click Analyze CRISPR to inspect PAM sites and off-target risk."
        />
      )}
      {!loading && !error && result && (
        <section className="space-y-6 rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-medium text-ink">Candidate Guides</h2>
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
              <p className="text-xs text-ink-muted">PAM Sites Found</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.pam_sites.length}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-4">
              <p className="text-xs text-ink-muted">Ranked Guides</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.guides.length}
              </p>
            </div>
          </div>

          <div className="max-h-72 overflow-auto rounded-xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 border-b border-line bg-sand/70 text-xs uppercase tracking-[0.1em] text-ink">
                <tr>
                  <th className="px-4 py-2.5">Guide Sequence</th>
                  <th className="px-4 py-2.5 text-right">Position</th>
                  <th className="px-4 py-2.5">Strand</th>
                  <th className="px-4 py-2.5 text-right">On-Target</th>
                  <th className="px-4 py-2.5">Risk</th>
                  <th className="px-4 py-2.5 text-right">Off-Targets</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.data.guides.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-4 text-center text-xs text-ink-muted">
                      No candidate guides returned.
                    </td>
                  </tr>
                ) : (
                  result.data.guides.map((g, idx) => (
                    <tr key={`${g.sequence}-${idx}`}>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink">{g.sequence}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs text-ink-secondary">
                        {g.position}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink">{g.strand}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs text-ink">
                        {g.on_target_score}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-ink-secondary">{g.risk_rank}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs text-ink-secondary">
                        {g.off_targets.length}
                      </td>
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
