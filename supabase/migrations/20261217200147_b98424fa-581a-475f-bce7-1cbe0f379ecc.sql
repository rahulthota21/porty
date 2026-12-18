DO $$
DECLARE r record; cond text;
BEGIN
  FOR r IN
    SELECT tablename, policyname, qual FROM pg_policies
    WHERE schemaname = 'public' AND cmd = 'SELECT' AND policyname LIKE 'Anyone can read%'
      AND tablename IN ('content_blocks','bento_tiles','metrics','projects','publications','experience','skills','achievements','services','testimonials')
  LOOP
    cond := r.qual;
    EXECUTE format('ALTER POLICY %I ON public.%I TO anon', r.policyname, r.tablename);
    EXECUTE format('DROP POLICY "Admins can read all rows" ON public.%I', r.tablename);
    EXECUTE format('CREATE POLICY "Signed-in users read public rows, admins read all" ON public.%I FOR SELECT TO authenticated USING ((%s) OR public.is_admin())', r.tablename, cond);
  END LOOP;
END $$;