ALTER TABLE public.bento_tiles DROP CONSTRAINT bento_tiles_type_check;
UPDATE public.bento_tiles SET type = 'spotlight', title = 'Spotlight', content = '{}'::jsonb WHERE type = 'github';
ALTER TABLE public.bento_tiles ADD CONSTRAINT bento_tiles_type_check
  CHECK (type IN ('intro','status','now','metrics','paper','stack','spotlight','custom'));
DELETE FROM public.content_blocks WHERE key IN ('github.note','github.less','github.more');
INSERT INTO public.content_blocks (key, value) VALUES
  ('spotlight.cta', 'Read the case study'),
  ('spotlight.empty', 'Featured projects will appear here.')
ON CONFLICT (key) DO NOTHING;