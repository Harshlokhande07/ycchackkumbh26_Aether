import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

describe('App Routing Shell', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders sidebar navigation and overview health card', async () => {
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
    expect(screen.getByText('GENETIC RESCUE')).toBeInTheDocument();
    expect(screen.getByText('Genomics Lab')).toBeInTheDocument();
    expect(await screen.findByText('genomics')).toBeInTheDocument();
  });
});
