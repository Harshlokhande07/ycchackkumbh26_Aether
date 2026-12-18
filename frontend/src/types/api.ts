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
  reference_sequence: string | null;
  pam: string;
  guide_length: number;
  mismatch_threshold: number;
}

export interface CrisprCoordinate {
  start_0based: number;
  end_0based: number;
  start_1based: number;
  end_1based: number;
}

export interface CrisprMismatchCoordinate {
  guide_position_1based: number;
  reference_position_0based: number;
  reference_position_1based: number;
  guide_base: string;
  reference_base: string;
  reference_genomic_base: string;
}

export interface CrisprOffTargetMatch {
  candidate_guide_id: string;
  reference_sequence_id: string;
  reference_start_0based: number;
  reference_end_0based: number;
  reference_start_1based: number;
  reference_end_1based: number;
  strand: string;
  reference_target_sequence: string;
  reference_genomic_sequence: string;
  candidate_guide_sequence: string;
  pam_sequence: string;
  pam_compatibility: 'compatible' | 'incompatible' | string;
  total_mismatch_count: number;
  mismatch_coordinates: CrisprMismatchCoordinate[];
  mismatch_positions_guide_1based: number[];
  mismatch_distribution: string;
  risk_category: string;
}

export interface CrisprGuide {
  guide_id: string;
  guide_sequence: string;
  guide_length: number;
  gc_percentage: number;
  pam: string;
  pam_compatibility: string;
  strand: string;
  candidate_status: string;
  position: CrisprCoordinate;
  on_target_score: number | null;
  on_target_score_method: string;
  off_target_matches: CrisprOffTargetMatch[];
  off_target_count: number;
  risk_category: string;
  computational_priority: string;
  risk_explanation: string[];
}

export interface CrisprOffTargetSummary {
  off_target_analysis: 'performed' | 'not_performed' | string;
  reference_records_examined: number;
  reference_positions_searched?: number;
  potential_off_target_matches: number;
  mismatch_threshold: number;
  search_scope?: string;
  intended_target_exclusion?: 'inferred' | 'explicit' | 'unresolved' | string;
  candidate_ranking_method?: string;
}

export interface CrisprData {
  demo?: boolean;
  note?: string;
  pam_sites_found: number;
  guides_generated: number;
  guides: CrisprGuide[];
  off_target_summary: CrisprOffTargetSummary;
  execution_time_ms?: number;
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
