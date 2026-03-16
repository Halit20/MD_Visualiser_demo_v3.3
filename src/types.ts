export type PainType = 'neuropathic' | 'inflammatory' | 'musculoskeletal' | 'mixed' | 'unknown';

export interface SessionSummary {
  id: string;
  patient_id: string;
  date: string;
  description: string;
  pain_type?: PainType;
  primary_class?: string;
  active_regions_count?: number;
  trend?: 'improving' | 'worsening' | 'stable' | 'new_activity';
  severity_level?: 'mild' | 'moderate' | 'severe' | 'extreme';
}

export interface FrameData {
  timepoint: string;
  intensities: Record<string, number>;
  functional_score?: number | null;
  symptoms?: string[];
  treatment?: string[];
  pain_type_override?: PainType;
  new_symptoms?: string[];
  resolved_symptoms?: string[];
  active_descriptors?: string[];
  functional_interpretation?: string;
}

export interface SessionData {
  schema_version: string;
  session_id: string;
  created_at: string;
  patient_anonymous_id: string;
  condition?: string;
  pain_type?: PainType;
  primary_class?: string;
  secondary_classes?: string[];
  body_model: string;
  regions: string[];
  timeline: string[];
  metrics: {
    scale: string;
    unit: string;
  };
  frames: FrameData[];
  derived?: {
    overall_trend?: string;
    relief_areas?: string[];
    burden_reduction?: number;
    active_zone_reduction?: number;
    peak_severity_reduction?: number;
  };
  data_quality?: {
    source: string;
    completeness: string;
    confidence: string;
  };
  notes?: string;
}
