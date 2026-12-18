
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- site_settings
CREATE TABLE public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  headline text, intro text, role_label text,
  status_text text, status_available boolean NOT NULL DEFAULT true,
  location text, timezone text, email text,
  linkedin_url text, github_url text, github_username text,
  resume_url text, cal_url text,
  accent_color text NOT NULL DEFAULT '#0F766E',
  seo_title text, seo_description text, og_image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX site_settings_single_row ON public.site_settings ((true));
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);

-- content_blocks
CREATE TABLE public.content_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.content_blocks TO anon, authenticated;
GRANT ALL ON public.content_blocks TO service_role;
ALTER TABLE public.content_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read content blocks" ON public.content_blocks FOR SELECT TO anon, authenticated USING (true);

-- bento_tiles
CREATE TABLE public.bento_tiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('intro','status','now','metrics','paper','stack','github','custom')),
  title text,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  col_span int NOT NULL DEFAULT 1 CHECK (col_span BETWEEN 1 AND 4),
  row_span int NOT NULL DEFAULT 1 CHECK (row_span BETWEEN 1 AND 4),
  sort_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX bento_tiles_sort_idx ON public.bento_tiles (sort_order);
GRANT SELECT ON public.bento_tiles TO anon, authenticated;
GRANT ALL ON public.bento_tiles TO service_role;
ALTER TABLE public.bento_tiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read visible tiles" ON public.bento_tiles FOR SELECT TO anon, authenticated USING (visible = true);

-- metrics
CREATE TABLE public.metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  value text NOT NULL,
  suffix text,
  sort_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX metrics_sort_idx ON public.metrics (sort_order);
GRANT SELECT ON public.metrics TO anon, authenticated;
GRANT ALL ON public.metrics TO service_role;
ALTER TABLE public.metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read visible metrics" ON public.metrics FOR SELECT TO anon, authenticated USING (visible = true);

-- projects
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text,
  cover_image_url text,
  key_metric text, key_metric_label text,
  accent_color text,
  tags text[] NOT NULL DEFAULT '{}',
  role text, period text,
  github_url text, live_url text,
  featured boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  case_study jsonb NOT NULL DEFAULT '{}'::jsonb,
  seo_title text, seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX projects_status_sort_idx ON public.projects (status, sort_order);
GRANT SELECT ON public.projects TO anon, authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read published projects" ON public.projects FOR SELECT TO anon, authenticated USING (status = 'published');

-- publications
CREATE TABLE public.publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  authors text, venue text, year int,
  pub_status text NOT NULL DEFAULT 'under_review' CHECK (pub_status IN ('published','accepted','under_review')),
  url text, pdf_url text, bibtex text, abstract text,
  related_project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  sort_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX publications_sort_idx ON public.publications (sort_order);
CREATE INDEX publications_related_project_idx ON public.publications (related_project_id);
GRANT SELECT ON public.publications TO anon, authenticated;
GRANT ALL ON public.publications TO service_role;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read visible publications" ON public.publications FOR SELECT TO anon, authenticated USING (visible = true);

-- experience
CREATE TABLE public.experience (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company text NOT NULL,
  role text NOT NULL,
  start_date date, end_date date,
  is_current boolean NOT NULL DEFAULT false,
  location text,
  bullets text[] NOT NULL DEFAULT '{}',
  logo_url text,
  kind text NOT NULL DEFAULT 'work' CHECK (kind IN ('work','research','hackathon','education')),
  sort_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX experience_sort_idx ON public.experience (sort_order);
GRANT SELECT ON public.experience TO anon, authenticated;
GRANT ALL ON public.experience TO service_role;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read visible experience" ON public.experience FOR SELECT TO anon, authenticated USING (visible = true);

-- skills
CREATE TABLE public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text,
  sort_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX skills_sort_idx ON public.skills (sort_order);
GRANT SELECT ON public.skills TO anon, authenticated;
GRANT ALL ON public.skills TO service_role;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read visible skills" ON public.skills FOR SELECT TO anon, authenticated USING (visible = true);

-- achievements
CREATE TABLE public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  date date,
  link text,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.achievements TO anon, authenticated;
GRANT ALL ON public.achievements TO service_role;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read visible achievements" ON public.achievements FOR SELECT TO anon, authenticated USING (visible = true);

-- services
CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  icon text,
  sort_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.services TO anon, authenticated;
GRANT ALL ON public.services TO service_role;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read visible services" ON public.services FOR SELECT TO anon, authenticated USING (visible = true);

-- testimonials
CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text, company text,
  quote text NOT NULL,
  avatar_url text,
  sort_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.testimonials TO anon, authenticated;
GRANT ALL ON public.testimonials TO service_role;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read visible testimonials" ON public.testimonials FOR SELECT TO anon, authenticated USING (visible = true);

-- messages
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  company text,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  is_read boolean NOT NULL DEFAULT false
);
CREATE INDEX messages_created_at_idx ON public.messages (created_at DESC);
GRANT INSERT ON public.messages TO anon, authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can send a message" ON public.messages FOR INSERT TO anon, authenticated
  WITH CHECK (
    is_read = false
    AND char_length(btrim(name)) BETWEEN 1 AND 100
    AND char_length(email) BETWEEN 3 AND 255 AND position('@' in email) > 1
    AND (company IS NULL OR char_length(company) <= 150)
    AND char_length(btrim(message)) BETWEEN 1 AND 5000
  );

-- updated_at triggers
CREATE TRIGGER site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER content_blocks_updated_at BEFORE UPDATE ON public.content_blocks FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER bento_tiles_updated_at BEFORE UPDATE ON public.bento_tiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER metrics_updated_at BEFORE UPDATE ON public.metrics FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER publications_updated_at BEFORE UPDATE ON public.publications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER experience_updated_at BEFORE UPDATE ON public.experience FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER skills_updated_at BEFORE UPDATE ON public.skills FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER achievements_updated_at BEFORE UPDATE ON public.achievements FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER services_updated_at BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER testimonials_updated_at BEFORE UPDATE ON public.testimonials FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ SEED ============
INSERT INTO public.site_settings (name, role_label, headline, intro, status_text, status_available, location, timezone, email, linkedin_url, github_url, github_username, accent_color, seo_title, seo_description)
VALUES ('Thota Rahul', 'Software engineer · AI systems',
  'I build backend systems and the AI that runs on them.',
  'Java, Python and AWS by day. Published research in medical imaging, climate risk and adaptive learning.',
  'Open to projects', true, 'Vijayawada, India', 'IST', 'rahulthota21@gmail.com',
  'https://linkedin.com/in/rahulthota21', 'https://github.com/rahulthota21', 'rahulthota21', '#0F766E',
  'Thota Rahul — Software engineer, backend and AI systems',
  'Portfolio of Thota Rahul: backend systems in Java, Python and AWS, and published research in medical imaging, climate risk and adaptive learning.');

INSERT INTO public.content_blocks (key, value) VALUES
('nav.work','Work'),('nav.research','Research'),('nav.experience','Experience'),('nav.contact','Contact'),
('nav.command_hint','⌘K'),('nav.command_label','Open command menu'),('nav.theme_toggle','Toggle theme'),('nav.menu','Menu'),
('hero.view_work','View work'),('hero.resume','Resume'),
('paper.status.published','Published'),('paper.status.accepted','Accepted'),('paper.status.under_review','Under review'),
('paper.empty','No papers yet.'),
('github.note','Sample data — live activity coming soon'),('github.less','Less'),('github.more','More'),
('work.title','Selected work'),('work.view_pill','View →'),('work.view_all','All work'),('work.empty','Projects are on their way.'),
('work.page_title','Work'),('work.page_intro','Systems I have designed, built and written up.'),
('project.back','All work'),('project.role','Role'),('project.period','Period'),('project.stack','Stack'),
('project.problem','Problem'),('project.approach','Approach'),('project.architecture','Architecture'),
('project.results','Results'),('project.learnings','Learnings'),('project.github','Source'),('project.live','Live'),
('project.paper','Paper'),('project.not_found','This project does not exist.'),
('research.page_title','Research'),('research.page_intro','Peer-reviewed papers on applied machine learning.'),
('research.empty','No papers yet.'),('research.link','Read paper'),('research.pdf','PDF'),('research.related','Related project'),
('experience.page_title','Experience'),('experience.page_intro','Where I have worked, studied and competed.'),
('experience.present','Present'),('experience.empty','Nothing here yet.'),
('experience.kind.work','Work'),('experience.kind.research','Research'),('experience.kind.hackathon','Hackathons'),('experience.kind.education','Education'),
('skills.title','Stack'),
('contact.page_title','Contact'),('contact.page_intro','Have a project or a role in mind? Send a note.'),
('contact.name_label','Name'),('contact.email_label','Email'),('contact.company_label','Company (optional)'),('contact.message_label','Message'),
('contact.submit','Send message'),('contact.sending','Sending…'),
('contact.success_title','Message sent'),('contact.success_body','Thanks for reaching out.'),
('contact.error','Something went wrong. Please try again.'),
('contact.validation','Please add your name, a valid email and a message.'),
('contact.direct','Or email me directly'),
('footer.email_label','Email'),('footer.linkedin_label','LinkedIn'),('footer.github_label','GitHub'),('footer.copyright','All rights reserved.'),
('command.placeholder','Type a command or search…'),('command.empty','No results.'),
('command.pages','Pages'),('command.projects','Projects'),('command.actions','Actions'),
('command.home','Home'),('command.toggle_theme','Toggle theme'),('command.copy_email','Copy email'),('command.email_copied','Email copied');

INSERT INTO public.bento_tiles (type, title, content, col_span, row_span, sort_order) VALUES
('intro', NULL, '{}', 3, 2, 1),
('status', 'Status', '{}', 1, 1, 2),
('now', 'Now', '{}', 1, 1, 3),
('metrics', 'By the numbers', '{}', 2, 1, 4),
('paper', 'Latest paper', '{}', 2, 1, 5),
('stack', 'Stack', '{}', 2, 1, 6),
('github', 'GitHub activity', '{"weeks": 26}', 2, 1, 7);

INSERT INTO public.metrics (label, value, suffix, sort_order) VALUES
('papers', '4', NULL, 1),
('sensitivity', '91.4', '%', 2),
('of 80 teams', 'Top 8', NULL, 3);

INSERT INTO public.projects (id, slug, title, summary, cover_image_url, key_metric, key_metric_label, tags, role, period, featured, sort_order, status, case_study) VALUES
('10000000-0000-4000-8000-000000000001', 'healthatm', 'HealthATM', 'Offline lung nodule screening.',
 '/__l5e/assets-v1/6beaf80e-3f18-470e-ab37-4e9f73b3d0c9/cover-healthatm.jpg',
 '91.4%', 'sensitivity', ARRAY['FastAPI','DICOM','3D segmentation','Grad-CAM'], 'Project lead', 'Nov 2025 – May 2026', true, 1, 'published',
 '{"approach":"Offline-first FastAPI backend for DICOM chest CT: preprocessing, detection, 3D segmentation, malignancy risk, Grad-CAM explainability, and JSON/PDF reports.","results":[{"label":"Sensitivity","value":"91.4%"},{"label":"Dice","value":"0.84"},{"label":"ROC-AUC","value":"0.91"},{"label":"Per study","value":"22.5s"}]}'),
('10000000-0000-4000-8000-000000000002', 'mock-n-hire', 'Mock''n-Hire', 'AI resume screening and emotion-aware mock interviews.',
 '/__l5e/assets-v1/97d56589-4e05-4801-9bba-8e8d138dfc84/cover-mocknhire.jpg',
 '86.4%', 'Precision@10', ARRAY['FastAPI','Supabase','Mistral','MobileNetV2'], 'Project lead', 'Mar – Jul 2025', true, 2, 'published',
 '{"approach":"FastAPI + Supabase with semantic ranking, Mistral question generation and MobileNetV2 stress analysis.","results":[{"label":"Precision@10","value":"86.4%"},{"label":"Top-5","value":"88.2%"},{"label":"Emotion accuracy","value":"82.6%"},{"label":"50 resumes","value":"3.2 min"}]}'),
('10000000-0000-4000-8000-000000000003', 'affectlearn', 'AffectLearn', 'Sentiment-aware STEM tutor.',
 '/__l5e/assets-v1/3d67914e-43fd-41b6-aad3-8f9104e82962/cover-affectlearn.jpg',
 '85.2%', 'human approval', ARRAY['LoRA','TinyLLaMA','RAG','FAISS','RoBERTa','Whisper'], NULL, 'Jan – Apr 2025', true, 3, 'published',
 '{"approach":"LoRA-tuned TinyLLaMA with RAG (FAISS + OpenStax), RoBERTa, Whisper and a webcam stress CNN.","results":[{"label":"Human approval","value":"85.2%"},{"label":"BLEU","value":"0.451"},{"label":"ROUGE-L","value":"0.772"}]}'),
('10000000-0000-4000-8000-000000000004', 'climate-smart-housing', 'Climate-smart housing', 'Explainable multi-hazard risk.',
 '/__l5e/assets-v1/a37d428e-56b8-42f2-b7b3-4a14c6fb54cd/cover-climate.jpg',
 '0.92', 'AUC', ARRAY['Google Earth Engine','BigQuery','XGBoost','Vertex AI','SHAP','Cloud Run','Next.js'], NULL, NULL, true, 4, 'published',
 '{"approach":"Google Earth Engine and BigQuery feeding XGBoost on Vertex AI, explained with SHAP, served by FastAPI on Cloud Run with a Next.js front end.","results":[{"label":"AUC","value":"0.92"}]}');

INSERT INTO public.publications (title, authors, venue, year, pub_status, related_project_id, sort_order) VALUES
('Explainable AI for Climate-Smart Housing', 'Second author', 'Springer LNNS Vol. 1825, CIS 2025', 2025, 'published', '10000000-0000-4000-8000-000000000004', 1),
('HealthATM: Lightweight and Explainable AI for Lung Nodule Screening', NULL, 'IEEE GCON 2026', 2026, 'accepted', '10000000-0000-4000-8000-000000000001', 2),
('Mock''n-Hire: AI System for Automated Resume Screening', NULL, 'IEEE ICCNT 2026', 2026, 'accepted', '10000000-0000-4000-8000-000000000002', 3),
('AffectLearn: Sentiment-Aware Adaptive STEM Tutor with LoRA LLMs', 'Second author', 'IEEE TALE 2026', 2026, 'accepted', '10000000-0000-4000-8000-000000000003', 4);

INSERT INTO public.experience (company, role, start_date, end_date, is_current, bullets, kind, sort_order) VALUES
('CAK Consultancy Group', 'Software Engineer', '2026-09-01', NULL, true, ARRAY[
  'Built multi-field partial-match search across DynamoDB tables, filtered against AWS Cognito.',
  'Shipped account-security features (admin lockout, credential-reset workflows) in Java, Python and REST APIs.',
  'Kept release quality high with SonarQube and PR-based CI/CD on CodeCommit, CodePipeline and CloudFormation.'], 'work', 1),
('Infosys Springboard', 'AI/ML Intern', '2024-10-01', '2024-12-01', false, ARRAY[
  'Built a Scikit-learn pipeline classifying diabetic, pre-diabetic and healthy patients, comparing models on Precision, Recall, F1 and AUC.'], 'work', 2),
('Amrita Vishwa Vidyapeetham', 'B.Tech, Computer Science and Engineering', '2022-01-01', '2026-01-01', false, ARRAY['GPA 8.29'], 'education', 3),
('Tredence Hackathon 2025', 'Top 8 of 80 teams', '2025-01-01', NULL, false, ARRAY['TravelSync — an AI itinerary planner built in 24 hours.'], 'hackathon', 4);

INSERT INTO public.skills (name, category, sort_order) VALUES
('Python','Languages',1),('Java','Languages',2),('SQL','Languages',3),
('FastAPI','Backend',4),('REST','Backend',5),('Pydantic','Backend',6),
('AWS','Cloud & tools',7),('Cognito','Cloud & tools',8),('DynamoDB','Cloud & tools',9),('IAM','Cloud & tools',10),
('CloudFormation','Cloud & tools',11),('CodePipeline','Cloud & tools',12),('Docker','Cloud & tools',13),('Git','Cloud & tools',14),
('PostgreSQL','Databases',15),('Supabase','Databases',16),
('LLMs','AI / ML',17),('RAG','AI / ML',18),('FAISS','AI / ML',19),('Embeddings','AI / ML',20),('LoRA','AI / ML',21),
('Scikit-learn','AI / ML',22),('XGBoost','AI / ML',23);
