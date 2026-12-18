import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiClientError, analyzeGenomics, getHealth } from './api';

describe('api client', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns parsed JSON on success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'UP',
        gateway: 'UP',
        engines: { genomics: 'UP', crispr: 'UP', population: 'UP', rewilding: 'UP' },
      }),
    } as Response);

    const res = await getHealth();
    expect(res.status).toBe('UP');
    expect(res.engines.genomics).toBe('UP');
  });

  it('normalizes HTTP error envelope into ApiClientError', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        status: 'error',
        module: 'genomics',
        error: {
          code: 'INVALID_INPUT',
          message: 'FASTA sequence is invalid',
          details: ['Missing header'],
        },
      }),
    } as Response);

    await expect(
      analyzeGenomics({
        sequence_a: 'X',
        sequence_b: 'Y',
        species_a: 'A',
        species_b: 'B',
      })
    ).rejects.toMatchObject({
      name: 'ApiClientError',
      code: 'INVALID_INPUT',
      statusCode: 400,
      message: 'FASTA sequence is invalid',
    });
  });

  it('normalizes network error into NETWORK_ERROR', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(getHealth()).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      message: 'Failed to fetch',
    });
  });

  it('aborts and throws TIMEOUT_ERROR when request exceeds timeoutMs', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          const signal = init?.signal as AbortSignal;
          signal.addEventListener('abort', () => {
            const err = new Error('The operation was aborted');
            err.name = 'AbortError';
            reject(err);
          });
        })
    );

    try {
      await getHealth({ timeoutMs: 10 });
      expect.fail('Expected timeout error');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiClientError);
      expect((err as ApiClientError).code).toBe('TIMEOUT_ERROR');
    }
  });
});
