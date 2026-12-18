export type ModuleName =
  | 'gateway'
  | 'genomics'
  | 'crispr'
  | 'population'
  | 'rewilding'
  | 'benchmark';

export type ErrorCode =
  | 'INVALID_INPUT'
  | 'ENGINE_UNAVAILABLE'
  | 'ENGINE_TIMEOUT'
  | 'ENGINE_ERROR'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR'
  | 'TIMEOUT_ERROR'
  | 'HTTP_ERROR';

export interface ApiEnvelope<T> {
  status: 'success';
  module: ModuleName | string;
  execution_time_ms: number;
  data: T;
}

export interface ApiErrorDetail {
  code: ErrorCode | string;
  message: string;
  details: string[];
}

export interface ApiErrorEnvelope {
  status: 'error';
  module: ModuleName | string;
  error: ApiErrorDetail;
}

export interface HealthResponse {
  status: string;
  gateway: string;
  engines: Record<string, string>;
}

export interface GenomicsRequest {
  sequence_a: string;
  sequence_b: string;
  species_a: string;
  species_b: string;
}

export interface GenomicsVariant {
  type: 'SNP' | 'INSERTION' | 'DELETION' | string;
  position: number;
  ref: string;
  alt: string;
  annotation: string;
}

export interface GenomicsData {
  demo?: boolean;
  note?: string;
  species_a?: string;
  species_b?: string;
  sequence_info: Record<string, { length?: number; gc_percent?: number }>;
  alignment: {
    aligned_a: string;
    aligned_b: string;
    identity_percent: number;
    method: string;
  };
  variants: GenomicsVariant[];
}

export interface CrisprRequest {
  sequence: string;
  reference: string | null;
  pam: string;
  guide_length: number;
}

export interface CrisprOffTarget {
  position: number;
  mismatches: number;
  mismatch_positions: number[];
}

export interface CrisprGuide {
  sequence: string;
  position: number;
  strand: string;
  on_target_score: number;
  scoring_method: string;
  risk_rank: string | number;
  off_targets: CrisprOffTarget[];
}

export interface CrisprData {
  demo?: boolean;
  note?: string;
  pam?: string;
  guide_length?: number;
  pam_sites: number[];
  guides: CrisprGuide[];
  disclaimer: string;
}

export interface PopulationRequest {
  founders: number;
  generations: number;
  replicates: number;
  seed: number;
}

export interface PopulationSeries {
  heterozygosity: number[];
  inbreeding_F: number[];
  population_size: number[];
  extinction_probability: number;
}

export interface PopulationData {
  demo?: boolean;
  note?: string;
  seed: number;
  founders: number;
  generations: number;
  random_mating: PopulationSeries;
  genetic_rescue: PopulationSeries;
  summary: Record<string, string | number>;
}

export interface RewildingRequest {
  warming_celsius: number;
  region: string | null;
}

export interface RewildingData {
  demo?: boolean;
  note?: string;
  warming_celsius: number;
  region: string | null;
  current: number[][];
  future: number[][];
  suitable_area_km2: number;
  unsuitable_area: number;
  change_summary: Record<string, string | number>;
}

export interface BenchmarkModuleEntry {
  module: string;
  execution_time_ms: number | null;
  input_summary: string;
  output_summary: string;
  seed?: number | null;
}

export interface BenchmarkData {
  demo?: boolean;
  modules: BenchmarkModuleEntry[];
  limitations: string[];
}
