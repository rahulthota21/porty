CREATE TABLE public.changelog_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  version text,
  title text NOT NULL,
  type text NOT NULL DEFAULT 'new' CHECK (type IN ('new','improved','fixed')),
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX changelog_entries_date_idx ON public.changelog_entries (entry_date DESC);

CREATE TABLE public.uses_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.uses_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.uses_categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  image_url text,
  link text,
  recommended boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX uses_items_category_id_idx ON public.uses_items (category_id);

GRANT SELECT ON public.changelog_entries, public.uses_categories, public.uses_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.changelog_entries, public.uses_categories, public.uses_items TO authenticated;
GRANT ALL ON public.changelog_entries, public.uses_categories, public.uses_items TO service_role;

ALTER TABLE public.changelog_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uses_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uses_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read visible changelog entries" ON public.changelog_entries FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.changelog_entries FOR SELECT TO authenticated USING (visible = true OR public.is_admin());
CREATE POLICY "Admins can add rows" ON public.changelog_entries FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can change rows" ON public.changelog_entries FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can remove rows" ON public.changelog_entries FOR DELETE TO authenticated USING (public.is_admin());

CREATE POLICY "Anyone can read visible uses categories" ON public.uses_categories FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.uses_categories FOR SELECT TO authenticated USING (visible = true OR public.is_admin());
CREATE POLICY "Admins can add rows" ON public.uses_categories FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can change rows" ON public.uses_categories FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can remove rows" ON public.uses_categories FOR DELETE TO authenticated USING (public.is_admin());

CREATE POLICY "Anyone can read visible uses items" ON public.uses_items FOR SELECT TO anon USING (visible = true);
CREATE POLICY "Signed-in users read public rows, admins read all" ON public.uses_items FOR SELECT TO authenticated USING (visible = true OR public.is_admin());
CREATE POLICY "Admins can add rows" ON public.uses_items FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can change rows" ON public.uses_items FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can remove rows" ON public.uses_items FOR DELETE TO authenticated USING (public.is_admin());

-- Business card. No public read: it can hold a phone number, so the site reads it on the
-- server and passes on only the fields switched on.
CREATE TABLE public.card_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  photo_url text,
  intro text,
  phone text,
  website_url text,
  show_email boolean NOT NULL DEFAULT true,
  show_phone boolean NOT NULL DEFAULT false,
  show_linkedin boolean NOT NULL DEFAULT true,
  show_github boolean NOT NULL DEFAULT true,
  show_website boolean NOT NULL DEFAULT true,
  show_resume boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.card_settings TO authenticated;
GRANT ALL ON public.card_settings TO service_role;
ALTER TABLE public.card_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read the card" ON public.card_settings FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admins can add rows" ON public.card_settings FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admins can change rows" ON public.card_settings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins can remove rows" ON public.card_settings FOR DELETE TO authenticated USING (public.is_admin());

CREATE TRIGGER changelog_entries_updated_at BEFORE UPDATE ON public.changelog_entries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER changelog_entries_history AFTER UPDATE OR DELETE ON public.changelog_entries FOR EACH ROW EXECUTE FUNCTION public.log_content_history();
CREATE TRIGGER uses_categories_updated_at BEFORE UPDATE ON public.uses_categories FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER uses_categories_history AFTER UPDATE OR DELETE ON public.uses_categories FOR EACH ROW EXECUTE FUNCTION public.log_content_history();
CREATE TRIGGER uses_items_updated_at BEFORE UPDATE ON public.uses_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER uses_items_history AFTER UPDATE OR DELETE ON public.uses_items FOR EACH ROW EXECUTE FUNCTION public.log_content_history();
CREATE TRIGGER card_settings_updated_at BEFORE UPDATE ON public.card_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER card_settings_history AFTER UPDATE OR DELETE ON public.card_settings FOR EACH ROW EXECUTE FUNCTION public.log_content_history();

INSERT INTO public.uses_categories (name, sort_order) VALUES
  ('Hardware', 0), ('Editor & terminal', 1), ('Dev tools', 2), ('Design tools', 3), ('Apps', 4);
INSERT INTO public.card_settings (website_url) VALUES ('https://rahulthota.dev');

ALTER TABLE public.site_settings
  ADD COLUMN effect_spotlight boolean NOT NULL DEFAULT true,
  ADD COLUMN effect_decode boolean NOT NULL DEFAULT true;

INSERT INTO public.content_blocks (key, value) VALUES
  ('footer.changelog','Changelog'),('footer.uses','Uses'),('footer.card','Card'),
  ('common.coming_soon','Coming soon.'),
  ('changelog.page_title','Changelog'),('changelog.page_intro','What is new on this site.'),
  ('changelog.type.new','New'),('changelog.type.improved','Improved'),('changelog.type.fixed','Fixed'),
  ('uses.page_title','Uses'),('uses.page_intro','The hardware, tools and apps I work with.'),
  ('uses.recommended','Recommended'),('uses.visit','Visit'),
  ('card.page_title','Card'),('card.email','Email'),('card.phone','Call'),('card.linkedin','LinkedIn'),
  ('card.github','GitHub'),('card.website','Website'),('card.resume','Résumé'),
  ('card.add_contact','Add to contacts'),('card.qr_caption','Scan to open this card'),
  ('project.decisions','Decision log'),('decision.decision','Decision'),
  ('decision.alternatives','Alternatives considered'),('decision.reasoning','Reasoning'),
  ('decision.tradeoff','Trade-off')
ON CONFLICT (key) DO NOTHING;