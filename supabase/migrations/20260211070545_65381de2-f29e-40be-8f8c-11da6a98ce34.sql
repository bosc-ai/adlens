
-- Create ads table
CREATE TABLE public.ads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  advertiser_name TEXT NOT NULL,
  ad_copy TEXT,
  headline TEXT,
  cta TEXT,
  creative_url TEXT,
  creative_type TEXT DEFAULT 'image' CHECK (creative_type IN ('image', 'video')),
  landing_page_url TEXT,
  active_start_date DATE,
  active_end_date DATE,
  active_days INTEGER DEFAULT 0,
  country TEXT DEFAULT 'US',
  raw_meta_data JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create ad_analysis table
CREATE TABLE public.ad_analysis (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ad_id UUID REFERENCES public.ads(id) ON DELETE CASCADE NOT NULL,
  category TEXT,
  funnel_stage TEXT CHECK (funnel_stage IN ('TOF', 'MOF', 'BOF')),
  psychological_triggers JSONB DEFAULT '[]',
  copy_score INTEGER DEFAULT 0,
  creative_score INTEGER DEFAULT 0,
  hook_score INTEGER DEFAULT 0,
  clarity_score INTEGER DEFAULT 0,
  pain_score INTEGER DEFAULT 0,
  proof_score INTEGER DEFAULT 0,
  cta_score INTEGER DEFAULT 0,
  structure_score INTEGER DEFAULT 0,
  offer_score INTEGER DEFAULT 0,
  first_impression_score INTEGER DEFAULT 0,
  emotional_intensity_score INTEGER DEFAULT 0,
  visual_clarity_score INTEGER DEFAULT 0,
  alignment_score INTEGER DEFAULT 0,
  scroll_stop_score INTEGER DEFAULT 0,
  improvement_suggestions JSONB DEFAULT '[]',
  improved_hooks JSONB DEFAULT '[]',
  improved_cta TEXT,
  overall_score INTEGER DEFAULT 0,
  longevity_score INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(ad_id)
);

-- Enable RLS
ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ad_analysis ENABLE ROW LEVEL SECURITY;

-- Public read access for ads (this is a public tool)
CREATE POLICY "Anyone can read ads" ON public.ads FOR SELECT USING (true);
CREATE POLICY "Anyone can insert ads" ON public.ads FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can read analysis" ON public.ad_analysis FOR SELECT USING (true);
CREATE POLICY "Anyone can insert analysis" ON public.ad_analysis FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update analysis" ON public.ad_analysis FOR UPDATE USING (true);
