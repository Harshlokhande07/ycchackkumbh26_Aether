import type {
  ApiEnvelope,
  ApiErrorEnvelope,
  BenchmarkData,
  CrisprData,
  CrisprRequest,
  ErrorCode,
  GenomicsData,
  GenomicsRequest,
  HealthResponse,
  PopulationData,
  PopulationRequest,
  RewildingData,
  RewildingRequest,
} from '../types/api';

const DEFAULT_API_BASE_URL = 'http://localhost:8080';
const DEFAULT_TIMEOUT_MS = 15000;

export function getApiBaseUrl(): string {
  return import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
}

export class ApiClientError extends Error {
  readonly code: ErrorCode | string;
  readonly statusCode: number | null;
  readonly module: string;
  readonly details: string[];

  constructor(params: {
    code: ErrorCode | string;
    message: string;
    statusCode?: number | null;
    module?: string;
    details?: string[];
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.code = params.code;
    this.statusCode = params.statusCode ?? null;
    this.module = params.module ?? 'gateway';
    this.details = params.details ?? [];
  }
}

export interface RequestOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
}

function isErrorEnvelope(payload: unknown): payload is ApiErrorEnvelope {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }
  const candidate = payload as Partial<ApiErrorEnvelope>;
  return candidate.status === 'error' && typeof candidate.error === 'object' && candidate.error !== null;
}

async function requestJson<T>(
  path: string,
  init: RequestInit = {},
  options: RequestOptions = {}
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  const externalSignal = options.signal;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  let timedOut = false;
  const timerId = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
    });

    let body: unknown = null;
    try {
      body = (await response.json()) as unknown;
    } catch {
      body = null;
    }

    if (!response.ok) {
      if (isErrorEnvelope(body)) {
        throw new ApiClientError({
          code: body.error.code,
          message: body.error.message,
          statusCode: response.status,
          module: body.module,
          details: body.error.details ?? [],
        });
      }
      throw new ApiClientError({
        code: 'HTTP_ERROR',
        message: `Gateway returned HTTP ${response.status}`,
        statusCode: response.status,
      });
    }

    if (isErrorEnvelope(body)) {
      throw new ApiClientError({
        code: body.error.code,
        message: body.error.message,
        statusCode: response.status,
        module: body.module,
        details: body.error.details ?? [],
      });
    }

    return body as T;
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      if (timedOut) {
        throw new ApiClientError({
          code: 'TIMEOUT_ERROR',
          message: `Request timed out after ${timeoutMs} ms`,
        });
      }
      throw new ApiClientError({
        code: 'NETWORK_ERROR',
        message: 'Request was cancelled',
      });
    }
    throw new ApiClientError({
      code: 'NETWORK_ERROR',
      message: err instanceof Error ? err.message : 'Unable to reach Java gateway',
    });
  } finally {
    globalThis.clearTimeout(timerId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function getHealth(options?: RequestOptions): Promise<HealthResponse> {
  return requestJson<HealthResponse>('/api/health', { method: 'GET' }, options);
}

export async function analyzeGenomics(
  payload: GenomicsRequest,
  options?: RequestOptions
): Promise<ApiEnvelope<GenomicsData>> {
  return requestJson<ApiEnvelope<GenomicsData>>(
    '/api/genomics/analyze',
    { method: 'POST', body: JSON.stringify(payload) },
    options
  );
}

export async function analyzeCrispr(
  payload: CrisprRequest,
  options?: RequestOptions
): Promise<ApiEnvelope<CrisprData>> {
  return requestJson<ApiEnvelope<CrisprData>>(
    '/api/crispr/analyze',
    { method: 'POST', body: JSON.stringify(payload) },
    options
  );
}

export async function simulatePopulation(
  payload: PopulationRequest,
  options?: RequestOptions
): Promise<ApiEnvelope<PopulationData>> {
  return requestJson<ApiEnvelope<PopulationData>>(
    '/api/population/simulate',
    { method: 'POST', body: JSON.stringify(payload) },
    options
  );
}

export async function simulateRewilding(
  payload: RewildingRequest,
  options?: RequestOptions
): Promise<ApiEnvelope<RewildingData>> {
  return requestJson<ApiEnvelope<RewildingData>>(
    '/api/rewilding/simulate',
    { method: 'POST', body: JSON.stringify(payload) },
    options
  );
}

export async function getBenchmark(
  options?: RequestOptions
): Promise<ApiEnvelope<BenchmarkData>> {
  return requestJson<ApiEnvelope<BenchmarkData>>(
    '/api/benchmark',
    { method: 'GET' },
    options
  );
}
