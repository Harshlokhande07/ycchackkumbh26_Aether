import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { FloatingPillHeader } from './components/FloatingPillHeader';

describe('FloatingPillHeader & App Shell', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('FloatingPillHeader renders all 6 navigation links', () => {
    render(
      <MemoryRouter>
        <FloatingPillHeader />
      </MemoryRouter>
    );

    const expectedLinks = [
      'Overview',
      'Genomics Lab',
      'CRISPR',
      'Rescue Sim',
      'Rewilding',
      'Benchmark',
    ];
    for (const label of expectedLinks) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('Overview renders 4 module cards and System Health card', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'UP',
        gateway: 'UP',
        engines: {
          genomics: 'UP',
          crispr: 'UP',
          population: 'UP',
          rewilding: 'UP',
        },
      }),
    } as Response);

    render(<App />);
    expect(screen.getByRole('heading', { name: 'Comparative Genomics' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'CRISPR Safety Designer' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Rescue Simulator' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ecological Rewilding' })).toBeInTheDocument();
    expect(screen.getAllByText('Open module')).toHaveLength(4);
    expect(screen.getAllByText('No runs yet')).toHaveLength(4);
    expect(screen.getByText('No runs recorded yet.')).toBeInTheDocument();
    expect(await screen.findByText('genomics')).toBeInTheDocument();
  });
});
