import { ChevronDown, ChevronRight } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { FastaInput } from '../components/FastaInput';
import {
  DemoBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  PrimaryButton,
} from '../components/StatusStates';
import { DnaHelixAccent } from '../components/WildlifeMotifs';
import { useRunHistory } from '../context/RunHistoryContext';
import { analyzeGenomics } from '../services/api';
import type { ApiEnvelope, GenomicsData } from '../types/api';

const BLOCK_WIDTH = 60;
const INITIAL_BLOCKS = 4;

function AlignmentViewer({
  alignedA,
  alignedB,
  speciesA,
  speciesB,
}: {
  alignedA: string;
  alignedB: string;
  speciesA: string;
  speciesB: string;
}) {
  const [visibleBlocks, setVisibleBlocks] = useState(INITIAL_BLOCKS);

  const blocks = useMemo(() => {
    const out: { startCol: number; a: string; b: string }[] = [];
    for (let i = 0; i < alignedA.length; i += BLOCK_WIDTH) {
      out.push({
        startCol: i + 1,
        a: alignedA.slice(i, i + BLOCK_WIDTH),
        b: alignedB.slice(i, i + BLOCK_WIDTH),
      });
    }
    return out;
  }, [alignedA, alignedB]);

  if (blocks.length === 0) {
    return <p className="text-xs text-ink-muted">No alignment columns returned.</p>;
  }

  const shown = blocks.slice(0, visibleBlocks);
  const hasMore = blocks.length > visibleBlocks;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <span>
          Showing {shown.length} of {blocks.length} block(s) (60 columns per block)
        </span>
        <div className="flex items-center gap-3">
          <span>Match: neutral</span>
          <span className="rounded bg-status-error/10 px-1.5 py-0.5 text-status-error">
            Mismatch
          </span>
          <span className="rounded bg-sand/70 px-1.5 py-0.5 text-ink-secondary">Gap</span>
        </div>
      </div>

      <div className="space-y-3 overflow-x-auto rounded-xl border border-line bg-canvas p-4 font-mono text-xs">
        {shown.map((block) => (
          <div key={block.startCol} data-testid="alignment-block" className="space-y-1">
            <div className="text-[11px] text-ink-muted">
              Col {block.startCol}–{block.startCol + block.a.length - 1}
            </div>
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="w-20 shrink-0 truncate text-ink-secondary">{speciesA}</span>
              <div>
                {block.a.split('').map((ch, idx) => {
                  const other = block.b[idx] ?? '-';
                  const cls =
                    ch === '-' || other === '-'
                      ? 'bg-sand/70 text-ink-secondary'
                      : ch !== other
                        ? 'bg-status-error/15 font-semibold text-status-error'
                        : 'text-ink';
                  return (
                    <span key={idx} className={cls}>
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="w-20 shrink-0 truncate text-ink-secondary">{speciesB}</span>
              <div>
                {block.b.split('').map((ch, idx) => {
                  const other = block.a[idx] ?? '-';
                  const cls =
                    ch === '-' || other === '-'
                      ? 'bg-sand/70 text-ink-secondary'
                      : ch !== other
                        ? 'bg-status-error/15 font-semibold text-status-error'
                        : 'text-ink';
                  return (
                    <span key={idx} className={cls}>
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <button
          type="button"
          onClick={() => setVisibleBlocks((prev) => prev + INITIAL_BLOCKS)}
          className="rounded-full border border-line bg-canvas px-4 py-1.5 text-xs font-medium text-ink hover:bg-sand/60"
        >
          Show more ({blocks.length - visibleBlocks} remaining blocks)
        </button>
      )}
    </div>
  );
}

export function GenomicsPage() {
  const [speciesA, setSpeciesA] = useState('Mammuthus primigenius');
  const [speciesB, setSpeciesB] = useState('Elephas maximus');
  const [sequenceA, setSequenceA] = useState('');
  const [sequenceB, setSequenceB] = useState('');

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [matchScore, setMatchScore] = useState(2);
  const [mismatchPenalty, setMismatchPenalty] = useState(-1);
  const [gapOpen, setGapOpen] = useState(-5);
  const [gapExtend, setGapExtend] = useState(-1);
  const [minConserved, setMinConserved] = useState(10);
  const [codingMode, setCodingMode] = useState<'auto' | 'true' | 'false'>('auto');

  const [typeFilter, setTypeFilter] = useState<string>('ALL');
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
        mode: 'global',
        match: matchScore,
        mismatch: mismatchPenalty,
        gap_open: gapOpen,
        gap_extend: gapExtend,
        min_conserved_length: minConserved,
        coding: codingMode,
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

  const filteredVariants = useMemo(() => {
    if (!result) {
      return [];
    }
    if (typeFilter === 'ALL') {
      return result.data.variants;
    }
    return result.data.variants.filter((v) => v.type === typeFilter);
  }, [result, typeFilter]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="MODULE 01 · COMPARATIVE GENOMICS"
        title="Comparative Genomics Lab"
        description="Global affine-gap alignment, left-normalized variant calling, and conservation region screening."
        badge={
          <div className="flex items-center gap-3">
            {result?.data.demo && <DemoBadge />}
            <DnaHelixAccent className="hidden h-8 w-8 text-accent/70 sm:block" />
          </div>
        }
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="species-a" className="block text-sm font-medium text-ink">
              Species A (Reference)
            </label>
            <input
              id="species-a"
              type="text"
              value={speciesA}
              onChange={(e) => setSpeciesA(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Reference lineage for 1-based coordinates</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="species-b" className="block text-sm font-medium text-ink">
              Species B (Query)
            </label>
            <input
              id="species-b"
              type="text"
              value={speciesB}
              onChange={(e) => setSpeciesB(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink"
            />
            <p className="text-xs text-ink-muted">Comparator species name</p>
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

        <div className="border-t border-line pt-4">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-secondary hover:text-ink"
          >
            {showAdvanced ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
            <span>Advanced Alignment Settings</span>
          </button>

          {showAdvanced && (
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              <div className="space-y-1">
                <label htmlFor="adv-match" className="block text-xs font-medium text-ink">
                  Match
                </label>
                <input
                  id="adv-match"
                  type="number"
                  value={matchScore}
                  onChange={(e) => setMatchScore(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs text-ink"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="adv-mismatch" className="block text-xs font-medium text-ink">
                  Mismatch
                </label>
                <input
                  id="adv-mismatch"
                  type="number"
                  value={mismatchPenalty}
                  onChange={(e) => setMismatchPenalty(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs text-ink"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="adv-gap-open" className="block text-xs font-medium text-ink">
                  Gap Open
                </label>
                <input
                  id="adv-gap-open"
                  type="number"
                  value={gapOpen}
                  onChange={(e) => setGapOpen(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs text-ink"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="adv-gap-extend" className="block text-xs font-medium text-ink">
                  Gap Extend
                </label>
                <input
                  id="adv-gap-extend"
                  type="number"
                  value={gapExtend}
                  onChange={(e) => setGapExtend(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs text-ink"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="adv-conserved" className="block text-xs font-medium text-ink">
                  Min Conserved
                </label>
                <input
                  id="adv-conserved"
                  type="number"
                  min={1}
                  value={minConserved}
                  onChange={(e) => setMinConserved(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-xs text-ink"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="adv-coding" className="block text-xs font-medium text-ink">
                  Coding
                </label>
                <select
                  id="adv-coding"
                  value={codingMode}
                  onChange={(e) => setCodingMode(e.target.value as 'auto' | 'true' | 'false')}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-2 text-xs text-ink"
                >
                  <option value="auto">auto</option>
                  <option value="true">true</option>
                  <option value="false">false</option>
                </select>
              </div>
            </div>
          )}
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
          description="Provide two FASTA sequences above and click Analyze Sequences to view identity, alignment blocks, and variants."
        />
      )}

      {!loading && !error && result && (
        <div className="space-y-6">
          <p className="rounded-xl border border-line bg-sand/50 px-4 py-2.5 text-xs text-ink-secondary">
            Coordinates are 1-based on Species A (reference), indels left-normalized.
          </p>

          {/* Summary Cards */}
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Alignment Score</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.alignment_score ?? '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Identity (Pairs / Cols)</p>
              <p className="mt-1 font-mono text-base font-semibold text-ink">
                {result.data.identity?.over_aligned_pairs ?? result.data.alignment.identity_percent}% /{' '}
                {result.data.identity?.over_alignment_columns ?? result.data.alignment.identity_percent}%
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Coverage</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.data.coverage_percentage ?? 100}%
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">SNPs / Ins / Del</p>
              <p className="mt-1 font-mono text-base font-semibold text-ink">
                {result.data.counts?.snps ?? 0} / {result.data.counts?.insertions ?? 0} /{' '}
                {result.data.counts?.deletions ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Method</p>
              <p className="mt-1 font-mono text-base font-medium text-ink">
                {result.data.method ?? result.data.alignment.method}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="text-xs text-ink-muted">Processing Time</p>
              <p className="mt-1 font-mono text-xl font-semibold text-ink">
                {result.execution_time_ms} ms
              </p>
            </div>
          </section>

          {/* Alignment Viewer */}
          <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-medium text-ink">Alignment Viewer</h2>
              {result.data.demo && <DemoBadge />}
            </div>
            <AlignmentViewer
              alignedA={result.data.alignment.aligned_a}
              alignedB={result.data.alignment.aligned_b}
              speciesA={result.data.species_a ?? speciesA}
              speciesB={result.data.species_b ?? speciesB}
            />
          </section>

          {/* Variant Table */}
          <section className="space-y-4 rounded-2xl border border-line bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-medium text-ink">Variants</h2>
              <div className="flex flex-wrap gap-2">
                {(['ALL', 'SNP', 'INSERTION', 'DELETION'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors duration-150 ${
                      typeFilter === t
                        ? 'bg-ink text-canvas'
                        : 'border border-line bg-canvas text-ink hover:bg-sand/60'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-72 overflow-auto rounded-xl border border-line">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 border-b border-line bg-sand/70 text-xs uppercase tracking-[0.1em] text-ink">
                  <tr>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5 text-right">Pos (A)</th>
                    <th className="px-4 py-2.5">Ref → Alt</th>
                    <th className="px-4 py-2.5 text-right">Length</th>
                    <th className="px-4 py-2.5">Annotation</th>
                    <th className="px-4 py-2.5 text-right">Col</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredVariants.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-4 text-center text-xs text-ink-muted">
                        No variants match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredVariants.map((v, idx) => (
                      <tr key={`${v.type}-${v.position}-${idx}`}>
                        <td className="px-4 py-2.5 font-mono text-xs text-ink">{v.type}</td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs text-ink-secondary">
                          {v.position_a ?? v.position}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-xs text-ink">
                          {v.ref} → {v.alt}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs text-ink-secondary">
                          {v.length ?? 1}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-ink-secondary">{v.annotation}</td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs text-ink-muted">
                          {v.alignment_column ?? '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Conserved Regions */}
          {result.data.conserved_regions && result.data.conserved_regions.length > 0 && (
            <section className="space-y-3 rounded-2xl border border-line bg-surface p-6">
              <h2 className="font-serif text-xl font-medium text-ink">Conserved Regions</h2>
              <div className="flex flex-wrap gap-2">
                {result.data.conserved_regions.map((r, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-line bg-canvas px-3 py-1 font-mono text-xs text-ink"
                  >
                    A:{r.start_a}–{r.end_a} ({r.length} bp)
                  </span>
                ))}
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
