import { ChevronDown, ChevronRight, ShieldAlert } from 'lucide-react';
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
import type { ApiEnvelope, CrisprData, CrisprGuide } from '../types/api';

function priorityBadgeClass(priority: string): string {
  switch (priority) {
    case 'High computational concern':
      return 'border-status-error/40 bg-surface text-status-error';
    case 'Caution':
      return 'border-status-warn/40 bg-sand/70 text-ink';
    case 'Higher computational priority':
      return 'border-status-up/40 bg-accent-soft text-status-up';
    default:
      return 'border-line bg-canvas text-ink-secondary';
  }
}

function GuideRow({
  guide,
  expanded,
  onToggle,
}: {
  guide: CrisprGuide;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr className="align-top">
        <td className="px-4 py-3 font-mono text-xs font-medium text-ink">{guide.guide_id}</td>
        <td className="px-4 py-3 font-mono text-xs text-ink">{guide.guide_sequence}</td>
        <td className="px-4 py-3 font-mono text-xs text-ink">{guide.pam}</td>
        <td className="px-4 py-3 font-mono text-xs text-ink">{guide.strand}</td>
        <td className="px-4 py-3 font-mono text-xs text-ink-secondary">
          {guide.position.start_1based}–{guide.position.end_1based}
        </td>
        <td className="px-4 py-3 text-right font-mono text-xs text-ink">
          {guide.gc_percentage.toFixed(1)}%
        </td>
        <td className="px-4 py-3">
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${priorityBadgeClass(
              guide.computational_priority
            )}`}
          >
            {guide.computational_priority}
          </span>
        </td>
        <td className="max-w-xs px-4 py-3 text-xs leading-relaxed text-ink-secondary">
          {guide.risk_explanation[0] ?? 'No additional explanation'}
        </td>
        <td className="px-4 py-3 text-right">
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-ink hover:bg-sand/60"
          >
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
            <span>{guide.off_target_count}</span>
          </button>
        </td>
      </tr>

      {expanded && (
        <tr className="bg-canvas/70">
          <td colSpan={9} className="px-4 py-4">
            <div className="space-y-3">
              {guide.risk_explanation.length > 1 && (
                <ul className="list-disc space-y-1 pl-5 text-xs text-ink-secondary">
                  {guide.risk_explanation.map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ul>
              )}

              {guide.off_target_matches.length === 0 ? (
                <p className="text-xs text-ink-muted">
                  No off-target matches reported within the configured mismatch threshold.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-line bg-surface">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-line bg-sand/60 uppercase tracking-[0.08em] text-ink">
                      <tr>
                        <th className="px-3 py-2">Reference ID</th>
                        <th className="px-3 py-2">Location (1-based)</th>
                        <th className="px-3 py-2">Strand</th>
                        <th className="px-3 py-2">Target Sequence</th>
                        <th className="px-3 py-2">PAM</th>
                        <th className="px-3 py-2 text-right">Mismatches</th>
                        <th className="px-3 py-2">Exact Mismatch Coordinates</th>
                        <th className="px-3 py-2">Category</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {guide.off_target_matches.map((m, idx) => (
                        <tr key={`${m.reference_sequence_id}-${m.reference_start_0based}-${idx}`}>
                          <td className="px-3 py-2 font-mono text-ink">
                            {m.reference_sequence_id}
                          </td>
                          <td className="px-3 py-2 font-mono text-ink-secondary">
                            {m.reference_start_1based}–{m.reference_end_1based}
                          </td>
                          <td className="px-3 py-2 font-mono text-ink">{m.strand}</td>
                          <td className="px-3 py-2 font-mono text-ink">
                            {m.reference_target_sequence}
                          </td>
                          <td className="px-3 py-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                m.pam_compatibility === 'compatible'
                                  ? 'bg-sand text-ink'
                                  : 'border border-line text-ink-muted'
                              }`}
                            >
                              {m.pam_compatibility}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-ink">
                            {m.total_mismatch_count}
                          </td>
                          <td className="px-3 py-2 font-mono text-ink-secondary">
                            {m.mismatch_coordinates.length === 0
                              ? 'exact match (0)'
                              : m.mismatch_coordinates
                                  .map(
                                    (c) =>
                                      `g${c.guide_position_1based}:${c.guide_base}->r${c.reference_position_1based}:${c.reference_base}`
                                  )
                                  .join(', ')}
                          </td>
                          <td className="px-3 py-2 text-ink-secondary">{m.risk_category}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export function CrisprPage() {
  const [sequence, setSequence] = useState('');
  const [referenceSequence, setReferenceSequence] = useState('');
  const [pam] = useState('NGG');
  const [guideLength, setGuideLength] = useState(20);
  const [mismatchThreshold, setMismatchThreshold] = useState(4);
  const [expandedGuideId, setExpandedGuideId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ApiEnvelope<CrisprData> | null>(null);
  const { recordRun } = useRunHistory();

  const executeAnalysis = async () => {
    if (!sequence.trim()) {
      setError('Target DNA sequence is required (raw A, T, C, G bases).');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setExpandedGuideId(null);
      const response = await analyzeCrispr({
        sequence: sequence.trim(),
        reference_sequence: referenceSequence.trim() ? referenceSequence.trim() : null,
        pam,
        guide_length: guideLength,
        mismatch_threshold: mismatchThreshold,
      });
      setResult(response);
      recordRun(
        {
          module: 'crispr',
          summary: `${response.data.guides_generated} guides evaluated (PAM ${pam})`,
          executionTimeMs: response.execution_time_ms,
          demo: Boolean(response.data.demo),
        },
        { guidesEvaluated: response.data.guides_generated }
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

  const summary = result?.data.off_target_summary;
  const analysisPerformed = summary?.off_target_analysis === 'performed';
  const exclusionStatus = summary?.intended_target_exclusion ?? 'not_applicable';

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="MODULE 02 · MULTIPLEX CRISPR"
        title="CRISPR Safety Designer"
        description="SpCas9 NGG guide candidate generation and Hamming-distance off-target screening against supplied reference DNA."
        badge={result?.data.demo ? <DemoBadge /> : undefined}
      />

      <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-sand/70 px-4 py-3 text-xs font-medium text-ink">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        <span>
          Computational candidate ranking only — not experimental safety validation. No on-target efficiency score is implemented.
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="space-y-2">
          <label htmlFor="crispr-sequence" className="block text-sm font-medium text-ink">
            Target DNA Sequence (raw A/T/C/G, no FASTA header)
          </label>
          <textarea
            id="crispr-sequence"
            rows={4}
            value={sequence}
            onChange={(e) => setSequence(e.target.value)}
            placeholder="ATGCATGCATGCATGCATGCAGG"
            className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
          />
          <p className="text-xs text-ink-muted">
            Accepts A, T, G, C only (whitespace ignored). N and U are rejected by the engine.
          </p>
        </div>

        <FastaInput
          id="crispr-reference"
          label="Reference DNA / FASTA (optional)"
          value={referenceSequence}
          onChange={setReferenceSequence}
          helperText="Optional plain DNA or multi-record FASTA for off-target mismatch scanning."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            <p className="text-xs text-ink-muted">SpCas9 protospacer length (default 20 nt)</p>
          </div>

          <div className="space-y-2">
            <label htmlFor="crispr-mismatch" className="block text-sm font-medium text-ink">
              Mismatch Threshold (0–8)
            </label>
            <input
              id="crispr-mismatch"
              type="number"
              min={0}
              max={8}
              value={mismatchThreshold}
              onChange={(e) => setMismatchThreshold(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 font-mono text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Maximum Hamming mismatches reported (default 4)</p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <PrimaryButton type="submit" loading={loading} loadingLabel="Analyzing...">
            Analyze CRISPR
          </PrimaryButton>
        </div>
      </form>

      {loading && <LoadingState message="Scanning NGG PAM sites and off-targets..." />}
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
          description="Enter a raw target DNA sequence and click Analyze CRISPR to inspect PAM sites, computational priority, and mismatch coordinates."
        />
      )}

      {!loading && !error && result && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">PAM Sites Found</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.pam_sites_found}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Guides Generated</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.guides_generated}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Reference Records</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {summary?.reference_records_examined ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Off-Target Matches</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {analysisPerformed ? (summary?.potential_off_target_matches ?? 0) : 'NOT PERFORMED'}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Execution Time</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.execution_time_ms} ms
              </p>
            </div>
          </section>

          {/* Scientific Status */}
          <section className="space-y-3 rounded-2xl border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-medium text-ink">Scientific Status</h2>
              {result.data.demo && <DemoBadge />}
            </div>
            <div className="flex flex-wrap gap-3 text-xs">
              <span
                className={`rounded-full border px-3 py-1 font-medium ${
                  analysisPerformed
                    ? 'border-status-up/40 bg-accent-soft text-status-up'
                    : 'border-status-warn/40 bg-sand/70 text-ink'
                }`}
              >
                Reference Analysis: {analysisPerformed ? 'PERFORMED' : 'NOT PERFORMED'}
              </span>
              {analysisPerformed && (
                <span
                  className={`rounded-full border px-3 py-1 font-medium ${
                    exclusionStatus === 'unresolved'
                      ? 'border-status-warn/40 bg-sand/70 text-ink'
                      : 'border-line bg-canvas text-ink-secondary'
                  }`}
                >
                  Intended-Site Exclusion: {exclusionStatus.toUpperCase()}
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">
              {!analysisPerformed
                ? 'No reference sequence was supplied. Off-target screening was NOT PERFORMED (guides are marked Unassessed — do not interpret this as zero off-targets).'
                : exclusionStatus === 'unresolved'
                  ? 'Intended target locus could not be uniquely resolved in the supplied reference; reported matches may include the intended locus.'
                  : 'Off-target scanning covers only the supplied reference records — not genome-wide safety.'}
            </p>
          </section>

          {/* Guide RNA Table */}
          <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-serif text-2xl font-medium text-ink">Guide RNA Candidates</h2>
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 border-b border-line bg-sand/70 text-xs uppercase tracking-[0.08em] text-ink">
                  <tr>
                    <th className="px-4 py-2.5">Guide ID</th>
                    <th className="px-4 py-2.5">Guide Sequence</th>
                    <th className="px-4 py-2.5">PAM</th>
                    <th className="px-4 py-2.5">Strand</th>
                    <th className="px-4 py-2.5">Position</th>
                    <th className="px-4 py-2.5 text-right">GC%</th>
                    <th className="px-4 py-2.5">Priority</th>
                    <th className="px-4 py-2.5">Risk Explanation</th>
                    <th className="px-4 py-2.5 text-right">Off-Targets</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {result.data.guides.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-6 text-center text-xs text-ink-muted">
                        No NGG PAM sites found in the supplied target sequence.
                      </td>
                    </tr>
                  ) : (
                    result.data.guides.map((guide) => (
                      <GuideRow
                        key={guide.guide_id}
                        guide={guide}
                        expanded={expandedGuideId === guide.guide_id}
                        onToggle={() =>
                          setExpandedGuideId((prev) =>
                            prev === guide.guide_id ? null : guide.guide_id
                          )
                        }
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
