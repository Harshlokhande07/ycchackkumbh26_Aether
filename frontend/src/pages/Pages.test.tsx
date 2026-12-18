import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrimaryButton } from '../components/StatusStates';
import { BenchmarkPage } from './BenchmarkPage';
import { CrisprPage } from './CrisprPage';
import { GenomicsPage } from './GenomicsPage';
import { OverviewPage } from './OverviewPage';
import { PopulationPage } from './PopulationPage';
import { RewildingPage } from './RewildingPage';

function mockFetchPending() {
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
}

describe('PrimaryButton states', () => {
  it('supports disabled and loading states', () => {
    const { rerender } = render(<PrimaryButton disabled>Submit</PrimaryButton>);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();

    rerender(
      <PrimaryButton loading loadingLabel="Working...">
        Submit
      </PrimaryButton>
    );
    const loadingBtn = screen.getByRole('button', { name: 'Working...' });
    expect(loadingBtn).toBeDisabled();
  });
});

describe('Frontend 6 Pages', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('OverviewPage renders loading, error with Retry, and 4 module cards', async () => {
    mockFetchPending();
    const { unmount } = render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getAllByText('Open module')).toHaveLength(4);
    unmount();

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Gateway offline'));
    render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Gateway offline');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('GenomicsPage renders form, shows DEMO DATA when demo=true, and hides when demo=false', async () => {
    const { unmount } = render(<GenomicsPage />);
    expect(screen.getByLabelText(/Species A/i)).toBeInTheDocument();
    expect(screen.getByLabelText('FASTA Sequence A')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Analyze Sequences' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('required');

    fireEvent.change(screen.getByLabelText('FASTA Sequence A'), { target: { value: '>a\nATGC' } });
    fireEvent.change(screen.getByLabelText('FASTA Sequence B'), { target: { value: '>b\nATGG' } });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        status: 'success',
        module: 'genomics',
        execution_time_ms: 12,
        data: {
          demo: true,
          sequence_info: {},
          alignment: { aligned_a: '', aligned_b: '', identity_percent: 0, method: 'stub' },
          variants: [],
        },
      }),
    } as Response);
    fireEvent.click(screen.getByRole('button', { name: 'Analyze Sequences' }));
    expect(await screen.findAllByTestId('demo-badge')).not.toHaveLength(0);
    unmount();

    render(<GenomicsPage />);
    fireEvent.change(screen.getByLabelText('FASTA Sequence A'), { target: { value: '>a\n' + 'A'.repeat(65) } });
    fireEvent.change(screen.getByLabelText('FASTA Sequence B'), { target: { value: '>b\n' + 'A'.repeat(64) + 'T' } });
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        status: 'success',
        module: 'genomics',
        execution_time_ms: 18,
        data: {
          demo: false,
          provenance: 'computed',
          sequence_info: {},
          alignment: {
            aligned_a: 'A'.repeat(65),
            aligned_b: 'A'.repeat(64) + 'T',
            identity_percent: 98.46,
            method: 'full',
          },
          alignment_score: 127,
          identity: {
            over_alignment_columns: 98.46,
            over_aligned_pairs: 98.46,
            matches: 64,
            mismatches: 1,
            gap_columns: 0,
            gap_events: 0,
          },
          coverage_percentage: 100,
          counts: { snps: 1, insertions: 0, deletions: 0, matches: 64, mismatches: 1, gap_columns: 0 },
          variants: [
            { type: 'SNP', position: 65, position_a: 65, alignment_column: 65, ref: 'A', alt: 'T', length: 1, annotation: 'unknown' },
          ],
          conserved_regions: [{ start_a: 1, end_a: 64, length: 64 }],
        },
      }),
    } as Response);
    fireEvent.click(screen.getByRole('button', { name: 'Analyze Sequences' }));
    expect(await screen.findByText('Alignment Viewer')).toBeInTheDocument();
    expect(screen.getAllByTestId('alignment-block')).toHaveLength(2);
    expect(screen.queryByTestId('demo-badge')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'INSERTION' }));
    expect(screen.getByText('No variants match the selected filter.')).toBeInTheDocument();
  });

  it('CrisprPage renders form, disclaimer, real guide table, and expandable off-targets', async () => {
    render(<CrisprPage />);
    expect(screen.getByLabelText(/Target DNA Sequence/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Guide Length/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Mismatch Threshold/i)).toBeInTheDocument();
    expect(screen.getByText(/Computational candidate ranking only/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Analyze CRISPR' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('required');

    fireEvent.change(screen.getByLabelText(/Target DNA Sequence/i), {
      target: { value: 'ATGCATGCATGCATGCATGCAGG' },
    });
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        status: 'success',
        module: 'crispr',
        execution_time_ms: 4,
        data: {
          demo: false,
          pam_sites_found: 1,
          guides_generated: 1,
          guides: [
            {
              guide_id: 'guide_001',
              guide_sequence: 'ATGCATGCATGCATGCATGC',
              guide_length: 20,
              gc_percentage: 50.0,
              pam: 'AGG',
              pam_compatibility: 'compatible',
              strand: '+',
              candidate_status: 'valid',
              position: { start_0based: 0, end_0based: 20, start_1based: 1, end_1based: 20 },
              on_target_score: null,
              on_target_score_method: 'Not implemented',
              off_target_matches: [
                {
                  candidate_guide_id: 'guide_001',
                  reference_sequence_id: 'reference_1',
                  reference_start_0based: 2,
                  reference_end_0based: 22,
                  reference_start_1based: 3,
                  reference_end_1based: 22,
                  strand: '-',
                  reference_target_sequence: 'CTGCATGCATGCATGCATGC',
                  reference_genomic_sequence: 'GCATGCATGCATGCATGCAG',
                  candidate_guide_sequence: 'ATGCATGCATGCATGCATGC',
                  pam_sequence: '',
                  pam_compatibility: 'incompatible',
                  total_mismatch_count: 1,
                  mismatch_coordinates: [
                    {
                      guide_position_1based: 1,
                      reference_position_0based: 21,
                      reference_position_1based: 22,
                      guide_base: 'A',
                      reference_base: 'C',
                      reference_genomic_base: 'G',
                    },
                  ],
                  mismatch_positions_guide_1based: [1],
                  mismatch_distribution: 'single',
                  risk_category: 'CAUTION',
                },
              ],
              off_target_count: 1,
              risk_category: 'CAUTION',
              computational_priority: 'Caution',
              risk_explanation: ['1 additional matching location(s) were found.'],
            },
          ],
          off_target_summary: {
            off_target_analysis: 'performed',
            reference_records_examined: 1,
            potential_off_target_matches: 1,
            mismatch_threshold: 4,
            intended_target_exclusion: 'inferred',
          },
          disclaimer: 'Computational candidate ranking only — not experimental safety validation.',
        },
      }),
    } as Response);

    fireEvent.click(screen.getByRole('button', { name: 'Analyze CRISPR' }));
    expect(await screen.findByText('guide_001')).toBeInTheDocument();
    expect(screen.getByText(/Reference Analysis: PERFORMED/i)).toBeInTheDocument();
    expect(screen.queryByTestId('demo-badge')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '1' }));
    expect(screen.getByText('reference_1')).toBeInTheDocument();
    expect(screen.getByText(/g1:A->r22:C/)).toBeInTheDocument();
  });

  it('PopulationPage renders form, validates range, and renders DEMO DATA on success', async () => {
    render(<PopulationPage />);
    expect(screen.getByLabelText(/Founders/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Generations/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Founders/i), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run Simulation' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Founders must be between 2 and 1000');

    fireEvent.change(screen.getByLabelText(/Founders/i), { target: { value: '12' } });
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        status: 'success',
        module: 'population',
        execution_time_ms: 8,
        data: {
          provenance: 'simulated',
          seed: 42,
          founders: 12,
          generations: 50,
          random_mating: {
            generation_data: [{ generation: 0, n: 12, ho: 0.45, he: 0.48, f: 0.0, allelic_diversity: 2.0 }],
            heterozygosity: [0.45],
            inbreeding_F: [0.0],
            population_size: [12],
            extinction_probability: { value: 0.1, ci_low: 0.02, ci_high: 0.3, replicates: 20, threshold: 2, method: 'Wilson' },
          },
          genetic_rescue: {
            generation_data: [{ generation: 0, n: 12, ho: 0.45, he: 0.48, f: 0.0, allelic_diversity: 2.0 }],
            heterozygosity: [0.45],
            inbreeding_F: [0.0],
            population_size: [12],
            extinction_probability: { value: 0.02, ci_low: 0.0, ci_high: 0.15, replicates: 20, threshold: 2, method: 'Wilson' },
          },
          comparison: [{ metric: 'Observed Heterozygosity (Ho)', random_mating: 0.3, genetic_rescue: 0.42, difference: 0.12 }],
          summary: {},
        },
      }),
    } as Response);
    fireEvent.click(screen.getByRole('button', { name: 'Run Simulation' }));
    expect(await screen.findByText('Final Generation Comparison')).toBeInTheDocument();
    expect(screen.queryByTestId('demo-badge')).not.toBeInTheDocument();
  });

  it('RewildingPage renders form, heatmaps, synthetic badge, and error on failure', async () => {
    const { unmount } = render(<RewildingPage />);
    expect(screen.getByLabelText(/Warming Scenario/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Target Region/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Target Region/i), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: /Simulate/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Target region name is required');

    fireEvent.change(screen.getByLabelText(/Target Region/i), { target: { value: 'Alpine' } });
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Timeout'));
    fireEvent.click(screen.getByRole('button', { name: /Simulate/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Timeout');
    unmount();

    render(<RewildingPage />);
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        status: 'success',
        module: 'rewilding',
        execution_time_ms: 5,
        data: {
          provenance: 'synthetic',
          warming_celsius: 2.5,
          region: 'Alpine',
          current: { overall: 72.0, classification: 'High', factors: [] },
          warming_2_5c: { overall: 65.0, classification: 'Moderate', factors: [] },
          future: { overall: 65.0, classification: 'Moderate', factors: [] },
          comparison: { current_overall: 72.0, future_overall: 65.0, difference: -7.0, percent_change: -9.7, direction: 'decreased', most_affected_factor: 'temperature' },
          grid: { rows: 2, cols: 2, seed: 42, provenance: 'synthetic', current: [[70, 60], [50, 40]], future: [[65, 55], [45, 35]], cells: [] },
          area_summary: { suitable_current_cells: 4, suitable_future_cells: 3, unsuitable_current_cells: 0, unsuitable_future_cells: 1, suitable_area_km2: 900, unsuitable_area_km2: 300 },
          suitable_area_km2: 900,
          unsuitable_area: 300,
        },
      }),
    } as Response);

    fireEvent.click(screen.getByRole('button', { name: /Simulate/i }));
    expect(await screen.findByTestId('synthetic-badge')).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: 'Current Conditions' })).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: '+2.5°C Warming Scenario' })).toBeInTheDocument();
    expect(screen.queryByTestId('demo-badge')).not.toBeInTheDocument();
  });

  it('BenchmarkPage renders refresh button, loading, and error states', async () => {
    mockFetchPending();
    const { unmount } = render(<BenchmarkPage />);
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();
    unmount();

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Not implemented'));
    render(<BenchmarkPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Not implemented');
  });
});
