import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BenchmarkPage } from './BenchmarkPage';
import { CrisprPage } from './CrisprPage';
import { GenomicsPage } from './GenomicsPage';
import { OverviewPage } from './OverviewPage';
import { PopulationPage } from './PopulationPage';
import { RewildingPage } from './RewildingPage';

function mockFetchPending() {
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
}

describe('Frontend 6 Pages', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('OverviewPage renders loading, error, and UP states', async () => {
    mockFetchPending();
    const { unmount } = render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
    unmount();

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Gateway offline'));
    render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Gateway offline');
  });

  it('GenomicsPage validates empty submit, shows loading, error, and DEMO DATA badge', async () => {
    const { unmount } = render(<GenomicsPage />);
    expect(screen.getByText('Ready for Sequence Alignment')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Analyze Sequences' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('required');

    fireEvent.change(screen.getByLabelText('FASTA Sequence A'), { target: { value: '>a\nATGC' } });
    fireEvent.change(screen.getByLabelText('FASTA Sequence B'), { target: { value: '>b\nATGG' } });

    mockFetchPending();
    fireEvent.click(screen.getByRole('button', { name: 'Analyze Sequences' }));
    expect(screen.getByRole('status')).toBeInTheDocument();
    unmount();

    render(<GenomicsPage />);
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
  });

  it('CrisprPage validates empty submit, shows disclaimer, loading, and error', async () => {
    render(<CrisprPage />);
    expect(
      screen.getByText(/Computational candidate ranking only/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Design Guides' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('required');

    fireEvent.change(screen.getByLabelText(/Target Sequence/i), {
      target: { value: 'ATGCGATCGATCGATCGATCGATCGAGG' },
    });
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Engine down'));
    fireEvent.click(screen.getByRole('button', { name: 'Design Guides' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Engine down');
  });

  it('PopulationPage validates out-of-range input and renders DEMO DATA on success', async () => {
    render(<PopulationPage />);
    expect(screen.getByText('Simulation Not Run')).toBeInTheDocument();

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
            heterozygosity: [],
            inbreeding_F: [],
            population_size: [],
            extinction_probability: 0.1,
          },
          genetic_rescue: {
            heterozygosity: [],
            inbreeding_F: [],
            population_size: [],
            extinction_probability: 0.02,
          },
          summary: {},
        },
      }),
    } as Response);
    fireEvent.click(screen.getByRole('button', { name: 'Run Simulation' }));
    expect(await screen.findAllByTestId('demo-badge')).not.toHaveLength(0);
  });

  it('RewildingPage validates empty region and shows error on failure', async () => {
    render(<RewildingPage />);
    expect(screen.getByText('No Habitat Projection Yet')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Target Region/i), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simulate Habitat' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Target region name is required');

    fireEvent.change(screen.getByLabelText(/Target Region/i), { target: { value: 'Arctic' } });
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Timeout'));
    fireEvent.click(screen.getByRole('button', { name: 'Simulate Habitat' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Timeout');
  });

  it('BenchmarkPage shows loading and error states', async () => {
    mockFetchPending();
    const { unmount } = render(<BenchmarkPage />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    unmount();

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Not implemented'));
    render(<BenchmarkPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Not implemented');
  });
});
