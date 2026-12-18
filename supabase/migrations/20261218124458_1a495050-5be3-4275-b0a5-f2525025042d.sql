CREATE TABLE public.explore_tiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target text NOT NULL UNIQUE CHECK (target IN ('work','research','experience','contact')),
  label text NOT NULL,
  preview_template text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.explore_tiles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.explore_tiles TO authenticated;
GRANT ALL ON public.explore_tiles TO service_role;
ALTER TABLE public.explore_tiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read visible explore tiles" ON public.explore_tiles FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.explore_tiles FOR SELECT TO authenticated USING (visible = true OR public.is_admin());
CREATE POLICY "Admins can add rows" ON public.explore_tiles FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can change rows" ON public.explore_tiles FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can remove rows" ON public.explore_tiles FOR DELETE TO authenticated USING (public.is_admin());
CREATE TRIGGER explore_tiles_updated_at BEFORE UPDATE ON public.explore_tiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER explore_tiles_history AFTER UPDATE OR DELETE ON public.explore_tiles FOR EACH ROW EXECUTE FUNCTION public.log_content_history();

CREATE TABLE public.next_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page text NOT NULL UNIQUE CHECK (page IN ('home','work','project','research','experience','contact')),
  first_target text NOT NULL CHECK (first_target IN ('none','work','research','experience','contact','next_project')),
  second_target text NOT NULL CHECK (second_target IN ('none','work','research','experience','contact','next_project')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.next_links TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.next_links TO authenticated;
GRANT ALL ON public.next_links TO service_role;
ALTER TABLE public.next_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read next links" ON public.next_links FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can add rows" ON public.next_links FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can change rows" ON public.next_links FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can remove rows" ON public.next_links FOR DELETE TO authenticated USING (public.is_admin());
CREATE TRIGGER next_links_updated_at BEFORE UPDATE ON public.next_links FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER next_links_history AFTER UPDATE OR DELETE ON public.next_links FOR EACH ROW EXECUTE FUNCTION public.log_content_history();

INSERT INTO public.explore_tiles (target, label, preview_template, sort_order) VALUES
  ('work', 'Work', '{projects} projects · latest: {latest_project}', 1),
  ('research', 'Research', '{papers} papers · {published} published', 2),
  ('experience', 'Experience', 'Now at {company}', 3),
  ('contact', 'Contact', '{status}', 4);

INSERT INTO public.next_links (page, first_target, second_target) VALUES
  ('home', 'work', 'contact'),
  ('work', 'research', 'contact'),
  ('project', 'next_project', 'contact'),
  ('research', 'work', 'experience'),
  ('experience', 'work', 'contact'),
  ('contact', 'work', 'research');

ALTER TABLE public.site_settings ADD COLUMN dock_enabled boolean NOT NULL DEFAULT true;

UPDATE public.bento_tiles SET content = content || jsonb_build_object('link',
  CASE type WHEN 'paper' THEN 'research' WHEN 'now' THEN 'experience' WHEN 'status' THEN 'contact' WHEN 'metrics' THEN 'work' END)
WHERE type IN ('paper','now','status','metrics');

INSERT INTO public.content_blocks (key, value) VALUES
  ('explore.title', 'Explore'),
  ('next.title', 'Where next?'),
  ('dock.label', 'Quick navigation'),
  ('dock.search', 'Search')
ON CONFLICT (key) DO NOTHING;