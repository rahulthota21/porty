DELETE FROM public.content_blocks WHERE key LIKE 'command.%' OR key IN ('nav.command_hint','nav.command_label','dock.search');
INSERT INTO public.content_blocks (key, value) VALUES
  ('hint.home','Back to home'),
  ('hint.theme','Switch light / dark'),
  ('hint.copy_bibtex','For LaTeX and reference managers'),
  ('hint.copy_citation','Plain-text reference'),
  ('hint.new_tab','Opens in a new tab'),
  ('hint.status.published','Peer-reviewed and published'),
  ('hint.status.accepted','Accepted, awaiting publication'),
  ('hint.status.under_review','Submitted, under peer review')
ON CONFLICT (key) DO NOTHING;