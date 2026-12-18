DROP POLICY IF EXISTS "Anyone can read settings" ON public.site_settings;
REVOKE ALL ON public.site_settings FROM anon, authenticated;
GRANT ALL ON public.site_settings TO service_role;