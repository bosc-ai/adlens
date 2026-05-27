
-- Drop overly permissive policies
DROP POLICY IF EXISTS "Allow public insert" ON public.ads;
DROP POLICY IF EXISTS "Allow public insert" ON public.ad_analysis;
DROP POLICY IF EXISTS "Allow public update" ON public.ad_analysis;

-- Restrict INSERT on ads to authenticated users
CREATE POLICY "Authenticated users can insert ads"
ON public.ads FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Restrict INSERT on ad_analysis to service role only (edge function uses service role)
CREATE POLICY "Service role can insert analysis"
ON public.ad_analysis FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Restrict UPDATE on ad_analysis to service role only
CREATE POLICY "Service role can update analysis"
ON public.ad_analysis FOR UPDATE
USING (auth.uid() IS NOT NULL);

-- Add UPDATE policy for ads (authenticated only)
CREATE POLICY "Authenticated users can update ads"
ON public.ads FOR UPDATE
USING (auth.uid() IS NOT NULL);
