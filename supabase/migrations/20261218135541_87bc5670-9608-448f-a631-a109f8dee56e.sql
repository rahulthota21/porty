CREATE TABLE public.beyond_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE CHECK (key IN ('quote','designs','favorites','writing','elsewhere')),
  title text NOT NULL DEFAULT '',
  item_count integer,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  author text,
  featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.designs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  image_url text,
  alt text,
  category text,
  year integer,
  tools text[] NOT NULL DEFAULT '{}',
  story text,
  featured boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.list_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid NOT NULL REFERENCES public.list_groups(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  layout text NOT NULL DEFAULT 'poster' CHECK (layout IN ('poster','portrait','square','logo','text')),
  show_ranks boolean NOT NULL DEFAULT true,
  preview_count integer NOT NULL DEFAULT 10,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lists_group_id_idx ON public.lists (group_id);
CREATE TABLE public.list_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
  name text NOT NULL,
  image_url text,
  alt text,
  subtitle text,
  note text,
  link text,
  tags text[] NOT NULL DEFAULT '{}',
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX list_items_list_id_idx ON public.list_items (list_id, sort_order);
CREATE TABLE public.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  excerpt text,
  cover_image_url text,
  cover_alt text,
  body text,
  tags text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  published_at date NOT NULL DEFAULT CURRENT_DATE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX posts_published_idx ON public.posts (status, published_at DESC);
CREATE TABLE public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL,
  handle text,
  url text NOT NULL,
  show_on_beyond boolean NOT NULL DEFAULT true,
  show_in_footer boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.beyond_sections, public.quotes, public.designs, public.list_groups, public.lists, public.list_items, public.posts, public.social_links TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.beyond_sections, public.quotes, public.designs, public.list_groups, public.lists, public.list_items, public.posts, public.social_links TO authenticated;
GRANT ALL ON public.beyond_sections, public.quotes, public.designs, public.list_groups, public.lists, public.list_items, public.posts, public.social_links TO service_role;

ALTER TABLE public.beyond_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.list_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read visible rows" ON public.beyond_sections FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.beyond_sections FOR SELECT TO authenticated USING (visible = true OR public.is_admin());
CREATE POLICY "Anyone can read visible rows" ON public.quotes FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.quotes FOR SELECT TO authenticated USING (visible = true OR public.is_admin());
CREATE POLICY "Anyone can read visible rows" ON public.designs FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.designs FOR SELECT TO authenticated USING (visible = true OR public.is_admin());
CREATE POLICY "Anyone can read visible rows" ON public.list_groups FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.list_groups FOR SELECT TO authenticated USING (visible = true OR public.is_admin());
CREATE POLICY "Anyone can read visible lists in visible groups" ON public.lists FOR SELECT TO anon
  USING (visible = true AND EXISTS (SELECT 1 FROM public.list_groups g WHERE g.id = group_id AND g.visible = true));
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.lists FOR SELECT TO authenticated
  USING ((visible = true AND EXISTS (SELECT 1 FROM public.list_groups g WHERE g.id = group_id AND g.visible = true)) OR public.is_admin());
CREATE POLICY "Anyone can read visible items of visible lists" ON public.list_items FOR SELECT TO anon
  USING (visible = true AND EXISTS (SELECT 1 FROM public.lists l WHERE l.id = list_id AND l.visible = true));
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.list_items FOR SELECT TO authenticated
  USING ((visible = true AND EXISTS (SELECT 1 FROM public.lists l WHERE l.id = list_id AND l.visible = true)) OR public.is_admin());
CREATE POLICY "Anyone can read published posts" ON public.posts FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.posts FOR SELECT TO authenticated USING (status = 'published' OR public.is_admin());
CREATE POLICY "Anyone can read visible rows" ON public.social_links FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.social_links FOR SELECT TO authenticated USING (visible = true OR public.is_admin());

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['beyond_sections','quotes','designs','list_groups','lists','list_items','posts','social_links'] LOOP
    EXECUTE format('CREATE POLICY "Admins can add rows" ON public.%I FOR INSERT TO authenticated WITH CHECK (public.is_admin())', t);
    EXECUTE format('CREATE POLICY "Admins can change rows" ON public.%I FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', t);
    EXECUTE format('CREATE POLICY "Admins can remove rows" ON public.%I FOR DELETE TO authenticated USING (public.is_admin())', t);
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', t || '_updated_at', t);
    EXECUTE format('CREATE TRIGGER %I AFTER UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.log_content_history()', t || '_history', t);
  END LOOP;
END $$;

ALTER TABLE public.explore_tiles DROP CONSTRAINT explore_tiles_target_check;
ALTER TABLE public.explore_tiles ADD CONSTRAINT explore_tiles_target_check CHECK (target IN ('work','research','experience','contact','beyond'));
ALTER TABLE public.next_links DROP CONSTRAINT next_links_page_check;
ALTER TABLE public.next_links ADD CONSTRAINT next_links_page_check CHECK (page IN ('home','work','project','research','experience','contact','beyond'));
ALTER TABLE public.next_links DROP CONSTRAINT next_links_first_target_check;
ALTER TABLE public.next_links ADD CONSTRAINT next_links_first_target_check CHECK (first_target IN ('none','work','research','experience','contact','beyond','next_project'));
ALTER TABLE public.next_links DROP CONSTRAINT next_links_second_target_check;
ALTER TABLE public.next_links ADD CONSTRAINT next_links_second_target_check CHECK (second_target IN ('none','work','research','experience','contact','beyond','next_project'));

INSERT INTO public.beyond_sections (key, title, item_count, sort_order) VALUES
  ('quote', 'Quote', NULL, 0),
  ('designs', 'Designs', 6, 1),
  ('favorites', 'Favorites', NULL, 2),
  ('writing', 'Writing', 3, 3),
  ('elsewhere', 'Find me elsewhere', NULL, 4);
INSERT INTO public.quotes (text, featured) VALUES ('Trust your wings, not the branch.', true);
INSERT INTO public.explore_tiles (target, label, preview_template, sort_order) VALUES ('beyond', 'Beyond work', '{quote}', 4);
INSERT INTO public.next_links (page, first_target, second_target) VALUES ('beyond', 'work', 'contact');
INSERT INTO public.social_links (platform, url, sort_order)
  SELECT 'LinkedIn', linkedin_url, 0 FROM public.site_settings WHERE linkedin_url IS NOT NULL AND linkedin_url <> ''
  UNION ALL
  SELECT 'GitHub', github_url, 1 FROM public.site_settings WHERE github_url IS NOT NULL AND github_url <> '';

INSERT INTO public.content_blocks (key, value) VALUES
  ('nav.beyond', 'Beyond work'),
  ('beyond.page_title', 'Beyond'),
  ('beyond.page_intro', ''),
  ('beyond.more_soon', 'More coming soon.'),
  ('beyond.see_all', 'See all'),
  ('beyond.back', 'Back to Beyond'),
  ('designs.page_title', 'Designs'),
  ('designs.page_intro', ''),
  ('designs.filter_all', 'All'),
  ('designs.filter_label', 'Filter designs'),
  ('designs.tools', 'Tools'),
  ('lightbox.label', 'Design viewer'),
  ('lightbox.close', 'Close'),
  ('lightbox.prev', 'Previous'),
  ('lightbox.next', 'Next'),
  ('lists.search', 'Search this list'),
  ('lists.search_empty', 'Nothing matches your search.'),
  ('lists.count', 'items'),
  ('lists.open_link', 'Open link'),
  ('lists.close', 'Close'),
  ('lists.scroll_prev', 'Scroll back'),
  ('lists.scroll_next', 'Scroll forward'),
  ('blog.page_title', 'Writing'),
  ('blog.page_intro', ''),
  ('blog.read_time', 'min read'),
  ('blog.share', 'Share'),
  ('blog.copy_link', 'Copy link'),
  ('blog.share_x', 'Share on X'),
  ('blog.share_linkedin', 'Share on LinkedIn'),
  ('blog.newer', 'Newer'),
  ('blog.older', 'Older'),
  ('blog.back', 'All writing');