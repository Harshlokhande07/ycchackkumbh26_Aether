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
    expect(screen.getByLabelText('Species A')).toBeInTheDocument();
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
    fireEvent.change(screen.getByLabelText('FASTA Sequence A'), { target: { value: '>a\nATGC' } });
    fireEvent.change(screen.getByLabelText('FASTA Sequence B'), { target: { value: '>b\nATGG' } });
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        status: 'success',
        module: 'genomics',
        execution_time_ms: 18,
        data: {
          demo: false,
          sequence_info: {},
          alignment: { aligned_a: 'ATGC', aligned_b: 'ATGG', identity_percent: 75, method: 'nw' },
          variants: [{ type: 'SNP', position: 4, ref: 'C', alt: 'G', annotation: 'unknown' }],
        },
      }),
    } as Response);
    fireEvent.click(screen.getByRole('button', { name: 'Analyze Sequences' }));
    expect(await screen.findByText('75%')).toBeInTheDocument();
    expect(screen.queryByTestId('demo-badge')).not.toBeInTheDocument();
  });

  it('CrisprPage renders form, disclaimer, loading, and error', async () => {
    render(<CrisprPage />);
    expect(screen.getByLabelText(/Target Sequence/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/PAM Motif/i)).toBeInTheDocument();
    expect(screen.getByText(/Computational candidate ranking only/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Analyze CRISPR' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('required');

    fireEvent.change(screen.getByLabelText(/Target Sequence/i), {
      target: { value: 'ATGCGATCGATCGATCGATCGATCGAGG' },
    });
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Engine down'));
    fireEvent.click(screen.getByRole('button', { name: 'Analyze CRISPR' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Engine down');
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
          demo: true,
          seed: 42,
          founders: 12,
          generations: 50,
          random_mating: {
            heterozygosity: [0.5],
            inbreeding_F: [0.0],
            population_size: [12],
            extinction_probability: 0.1,
          },
          genetic_rescue: {
            heterozygosity: [0.6],
            inbreeding_F: [0.0],
            population_size: [15],
            extinction_probability: 0.02,
          },
          summary: {},
        },
      }),
    } as Response);
    fireEvent.click(screen.getByRole('button', { name: 'Run Simulation' }));
    expect(await screen.findAllByTestId('demo-badge')).not.toHaveLength(0);
  });

  it('RewildingPage renders form, validates empty region, and shows error on failure', async () => {
    render(<RewildingPage />);
    expect(screen.getByLabelText(/Warming Scenario/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Target Region/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Target Region/i), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: /Simulate/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Target region name is required');

    fireEvent.change(screen.getByLabelText(/Target Region/i), { target: { value: 'Arctic' } });
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Timeout'));
    fireEvent.click(screen.getByRole('button', { name: /Simulate/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Timeout');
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
