export interface Ad {
  id: string;
  advertiser_name: string;
  ad_copy: string | null;
  headline: string | null;
  cta: string | null;
  creative_url: string | null;
  creative_type: string;
  landing_page_url: string | null;
  active_start_date: string | null;
  active_end_date: string | null;
  active_days: number;
  country: string;
  raw_meta_data: Record<string, unknown>;
  created_at: string;
}

export interface AdAnalysis {
  id: string;
  ad_id: string;
  category: string | null;
  funnel_stage: string | null;
  psychological_triggers: string[];
  copy_score: number;
  creative_score: number;
  hook_score: number;
  clarity_score: number;
  pain_score: number;
  proof_score: number;
  cta_score: number;
  structure_score: number;
  offer_score: number;
  first_impression_score: number;
  emotional_intensity_score: number;
  visual_clarity_score: number;
  alignment_score: number;
  scroll_stop_score: number;
  improvement_suggestions: string[];
  improved_hooks: string[];
  improved_cta: string | null;
  overall_score: number;
  longevity_score: number;
  created_at: string;
}

export interface AdWithAnalysis extends Ad {
  ad_analysis: AdAnalysis[] | null;
}

export type FunnelStage = 'TOF' | 'MOF' | 'BOF';
export type ScoreLevel = 'high' | 'medium' | 'low';

export type LiveAnalysisStatus = 'idle' | 'fetching' | 'analyzing' | 'complete' | 'error';

export interface AdScore {
  index: number;
  score: number;
  reason: string;
}

export interface LiveAdAnalysis {
  hook_pattern: string;
  emotional_triggers: string[];
  offer_mechanism: string;
  funnel_stage: FunnelStage | string;
  creative_format: string;
  cta_pattern: string;
  market_awareness_level: string;
  hook_breakdown: string[];
  emotional_drivers: string[];
  offer_mechanics: string[];
  creative_strategy: string[];
  winning_pattern_summary: string;
  ad_scores?: AdScore[];
  key_insights?: string[];
  what_to_implement?: string[];
  improvements?: string[];
  reel_ideas?: string[];
  ad_copy_variations?: string[];
  funnel_ideas?: string[];
}

export interface SavedInspirationAd {
  id: string;
  saved_at: string;
  page_name: string;
  body: string[];
  media_url: string;
  logo_url: string;
  is_video: boolean;
  is_carousel: boolean;
  start_date: string | null;
  score?: number;
  score_reason?: string;
  note?: string;
  keyword?: string;
}

export interface AdSnapshotCard {
  page_name: string;
  body: string[];
  titles: string[];
  captions: string[];
  descriptions: string[];
  snapshot_url: string;
  logo_url: string;
  media_url: string;
  media_type: "image" | "video";
  all_creative_urls: string[];
  is_video: boolean;
  is_carousel: boolean;
  impressions: { lower_bound?: string; upper_bound?: string } | string | null;
  spend: { lower_bound?: string; upper_bound?: string; currency?: string } | string | null;
  start_date: string | null;
  end_date: string | null;
  lib_id?: string;
}

export interface LiveAnalysisResponse {
  keyword: string;
  country: string;
  ads_analyzed: number;
  ads: AdSnapshotCard[];
  analysis: LiveAdAnalysis | null;
  message?: string;
  raw_ollama?: string;
}

export function getScoreLevel(score: number): ScoreLevel {
  if (score >= 80) return 'high';
  if (score >= 60) return 'medium';
  return 'low';
}

export const CATEGORIES = [
  'ecommerce', 'lead generation', 'webinar', 'coaching',
  'SaaS', 'info product', 'local business', 'app install', 'other'
];

export const FUNNEL_STAGES: FunnelStage[] = ['TOF', 'MOF', 'BOF'];

export const TRIGGERS = [
  'fear', 'scarcity', 'authority', 'social proof',
  'transformation', 'curiosity', 'urgency', 'logic', 'aspiration'
];
