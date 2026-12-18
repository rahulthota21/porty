CREATE TABLE public.currently_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  value text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.currently_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.currently_items TO authenticated;
GRANT ALL ON public.currently_items TO service_role;
ALTER TABLE public.currently_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read visible currently items" ON public.currently_items FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.currently_items FOR SELECT TO authenticated USING (visible = true OR public.is_admin());
CREATE POLICY "Admins can add rows" ON public.currently_items FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can change rows" ON public.currently_items FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can remove rows" ON public.currently_items FOR DELETE TO authenticated USING (public.is_admin());
CREATE TRIGGER currently_items_updated_at BEFORE UPDATE ON public.currently_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER currently_items_history AFTER UPDATE OR DELETE ON public.currently_items FOR EACH ROW EXECUTE FUNCTION public.log_content_history();

INSERT INTO public.currently_items (label, value, sort_order) VALUES
  ('Learning', 'AWS Advanced', 1),
  ('Building', 'Second Brain', 2),
  ('Reading', 'Inference Engineering', 3);

ALTER TABLE public.bento_tiles DROP CONSTRAINT bento_tiles_type_check;
UPDATE public.bento_tiles SET type = 'currently', title = 'Currently', content = '{}'::jsonb WHERE type = 'spotlight';
ALTER TABLE public.bento_tiles ADD CONSTRAINT bento_tiles_type_check
  CHECK (type IN ('intro','status','now','metrics','paper','stack','currently','custom'));
DELETE FROM public.content_blocks WHERE key IN ('spotlight.cta','spotlight.empty');
INSERT INTO public.content_blocks (key, value) VALUES
  ('currently.empty', 'Nothing to share right now.')
ON CONFLICT (key) DO NOTHING;