
-- Drop old restrictive policies that use (true) for write operations
DROP POLICY IF EXISTS "Anyone can insert ads" ON public.ads;
DROP POLICY IF EXISTS "Anyone can insert analysis" ON public.ad_analysis;
DROP POLICY IF EXISTS "Anyone can update analysis" ON public.ad_analysis;
