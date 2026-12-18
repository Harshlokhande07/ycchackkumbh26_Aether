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
  mode?: 'global';
  match?: number;
  mismatch?: number;
  gap_open?: number;
  gap_extend?: number;
  min_conserved_length?: number;
  coding?: 'auto' | 'true' | 'false';
}

export interface GenomicsVariant {
  id?: string;
  type: 'SNP' | 'INSERTION' | 'DELETION' | string;
  position: number;
  position_a?: number;
  end_a?: number;
  position_b?: number;
  alignment_column?: number;
  ref: string;
  alt: string;
  length?: number;
  annotation: string;
  context?: string;
}

export interface GenomicsRegion {
  start_a: number;
  end_a: number;
  length: number;
}

export interface GenomicsData {
  demo?: boolean;
  note?: string;
  provenance?: string;
  reference_implementation?: string;
  species_a?: string;
  species_b?: string;
  sequence_info: Record<
    string,
    { name?: string; length?: number; gc_percent?: number; n_count?: number }
  >;
  method?: string;
  coordinate_convention?: string;
  alignment: {
    aligned_a: string;
    aligned_b: string;
    midline?: string;
    length?: number;
    identity_percent: number;
    method: string;
  };
  alignment_score?: number;
  identity?: {
    over_alignment_columns: number;
    over_aligned_pairs: number;
    matches: number;
    mismatches: number;
    gap_columns: number;
    gap_events: number;
  };
  coverage_percentage?: number;
  counts?: {
    snps: number;
    insertions: number;
    deletions: number;
    matches: number;
    mismatches: number;
    gap_columns: number;
  };
  variants: GenomicsVariant[];
  conserved_regions?: GenomicsRegion[];
  summary?: string;
  warnings?: string[];
  limitations?: string[];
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

export interface PopulationRescueConfig {
  generation: number;
  migrants: number;
  donor_diversity: number;
  migrants_reproduce?: boolean;
}

export interface PopulationRequest {
  founders: number;
  generations: number;
  replicates: number;
  seed: number;
  loci?: number;
  carrying_capacity?: number;
  rescue?: PopulationRescueConfig;
}

export interface PopulationGenerationPoint {
  generation: number;
  n: number;
  n_p5?: number;
  n_p95?: number;
  ho: number;
  he: number;
  f: number;
  f_is?: number;
  allelic_diversity: number;
  segregating_loci?: number;
  ne?: number | null;
  extinct_fraction?: number;
}

export interface ExtinctionProbabilityDetail {
  value: number;
  ci_low: number;
  ci_high: number;
  extinct_replicates?: number;
  replicates: number;
  threshold: number;
  method: string;
}

export interface PopulationSeries {
  generation_data?: PopulationGenerationPoint[];
  final?: PopulationGenerationPoint;
  heterozygosity: number[];
  inbreeding_F: number[];
  population_size: number[];
  extinction_probability: number | ExtinctionProbabilityDetail;
}

export interface PopulationComparisonRow {
  metric: string;
  random_mating: number;
  genetic_rescue: number;
  difference: number;
}

export interface PopulationData {
  demo?: boolean;
  note?: string;
  provenance?: string;
  reference_implementation?: string;
  seed: number;
  founders: number;
  generations: number;
  replicates?: number;
  random_mating: PopulationSeries;
  genetic_rescue: PopulationSeries;
  comparison?: PopulationComparisonRow[];
  summary: Record<string, string | number>;
  assumptions?: string[];
  limitations?: string[];
}

export interface RewildingBaselineInput {
  temperature_c?: number;
  precipitation_mm?: number;
  vegetation_index?: number;
  water_availability?: number;
  habitat_area_km2?: number;
  fragmentation?: number;
  human_disturbance?: number;
}

export interface RewildingRequest {
  species_name?: string;
  region: string | null;
  warming_celsius: number;
  baseline?: RewildingBaselineInput;
  grid?: {
    rows: number;
    cols: number;
    seed: number;
  };
}

export interface RewildingFactorDetail {
  factor: string;
  input_value: number;
  unit: string;
  normalized_score: number;
  weight: number;
  weighted_contribution: number;
  directionality: string;
  provenance: string;
}

export interface RewildingScenarioResult {
  overall: number;
  classification: 'Low' | 'Moderate' | 'High' | string;
  factors: RewildingFactorDetail[];
}

export interface RewildingGridCell {
  habitat_id: string;
  row: number;
  col: number;
  current_score: number;
  current_category: string;
  future_score: number;
  future_category: string;
  delta: number;
}

export interface RewildingRecommendation {
  trigger_factor: string;
  trigger_score: string;
  prompt: string;
}

export interface RewildingData {
  demo?: boolean;
  note?: string;
  provenance?: string;
  provenance_label?: string;
  model_version?: string;
  reference_implementation?: string;
  species_name?: string;
  warming_celsius: number;
  region: string | null;
  current: number[][] | RewildingScenarioResult;
  future: number[][] | RewildingScenarioResult;
  warming_2_5c?: RewildingScenarioResult;
  comparison?: {
    current_overall: number;
    future_overall: number;
    difference: number;
    percent_change: number | null;
    direction: string;
    most_affected_factor: string;
  };
  grid?: {
    rows: number;
    cols: number;
    seed: number;
    provenance: string;
    current: number[][];
    future: number[][];
    cells: RewildingGridCell[];
  };
  area_summary?: {
    suitable_current_cells: number;
    suitable_future_cells: number;
    unsuitable_current_cells: number;
    unsuitable_future_cells: number;
    suitable_area_km2: number;
    unsuitable_area_km2: number;
  };
  suitable_area_km2: number;
  unsuitable_area: number;
  regional_change?: {
    cells_gained: number;
    cells_lost: number;
    cells_unchanged_suitability_band: number;
    mean_shift: number;
  };
  recommendations?: RewildingRecommendation[];
  assumptions?: string[];
  limitations?: string[];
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
