CREATE TABLE public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.admin_users TO authenticated;
GRANT ALL ON public.admin_users TO service_role;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can see their own admin row" ON public.admin_users
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce((SELECT auth.jwt() ->> 'aal'), '') = 'aal2'
     AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()));
$$;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

ALTER TABLE public.achievements ADD COLUMN sort_order integer NOT NULL DEFAULT 0;

CREATE TABLE public.content_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name text NOT NULL,
  row_id uuid NOT NULL,
  operation text NOT NULL,
  old_row jsonb NOT NULL,
  changed_by uuid,
  changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX content_history_row_idx ON public.content_history (table_name, row_id, changed_at DESC);
CREATE INDEX content_history_changed_at_idx ON public.content_history (changed_at DESC);
GRANT SELECT, DELETE ON public.content_history TO authenticated;
GRANT ALL ON public.content_history TO service_role;
ALTER TABLE public.content_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read history" ON public.content_history
  FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can delete history" ON public.content_history
  FOR DELETE TO authenticated USING (public.is_admin());

-- Stores the previous row on every real change; reordering alone is not recorded.
CREATE OR REPLACE FUNCTION public.log_content_history()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE'
     AND (to_jsonb(OLD) - 'updated_at' - 'sort_order') = (to_jsonb(NEW) - 'updated_at' - 'sort_order') THEN
    RETURN NULL;
  END IF;
  INSERT INTO public.content_history (table_name, row_id, operation, old_row, changed_by)
  VALUES (TG_TABLE_NAME, OLD.id, lower(TG_OP), to_jsonb(OLD), auth.uid());
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.log_content_history() FROM public, anon, authenticated;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['site_settings','content_blocks','bento_tiles','metrics','projects','publications','experience','skills','achievements','services','testimonials'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('CREATE POLICY "Admins can read all rows" ON public.%I FOR SELECT TO authenticated USING (public.is_admin())', t);
    EXECUTE format('CREATE POLICY "Admins can add rows" ON public.%I FOR INSERT TO authenticated WITH CHECK (public.is_admin())', t);
    EXECUTE format('CREATE POLICY "Admins can change rows" ON public.%I FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', t);
    EXECUTE format('CREATE POLICY "Admins can remove rows" ON public.%I FOR DELETE TO authenticated USING (public.is_admin())', t);
    EXECUTE format('CREATE TRIGGER %I AFTER UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.log_content_history()', t || '_history', t);
  END LOOP;
END $$;

GRANT SELECT, UPDATE, DELETE ON public.messages TO authenticated;
CREATE POLICY "Admins can read messages" ON public.messages
  FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can update messages" ON public.messages
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can delete messages" ON public.messages
  FOR DELETE TO authenticated USING (public.is_admin());

CREATE POLICY "Admins can list media" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'media' AND public.is_admin());
CREATE POLICY "Admins can upload media" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media' AND public.is_admin());
CREATE POLICY "Admins can replace media" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'media' AND public.is_admin()) WITH CHECK (bucket_id = 'media' AND public.is_admin());
CREATE POLICY "Admins can delete media" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'media' AND public.is_admin());