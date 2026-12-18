import type { ExploreTile, NextLinks, SectionTarget } from "./navigation";

// Plain DTOs for everything the public site renders. All of it comes from Supabase.
export type Settings = {
  dock_enabled: boolean;
  effect_spotlight: boolean;
  effect_decode: boolean;
  name: string;
  headline: string | null;
  intro: string | null;
  role_label: string | null;
  status_text: string | null;
  status_available: boolean;
  location: string | null;
  timezone: string | null;
  email: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  github_username: string | null;
  resume_url: string | null;
  cal_url: string | null;
  accent_color: string;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
};

export type TileType =
  "intro" | "status" | "now" | "metrics" | "paper" | "stack" | "currently" | "custom";

export type Tile = {
  id: string;
  type: TileType;
  link: SectionTarget | null;
  title: string | null;
  body: string | null;
  col_span: number;
  row_span: number;
};

/** One line of the homepage "Currently" tile, e.g. Learning: AWS Advanced. */
export type CurrentlyItem = { id: string; label: string; value: string };

export type Metric = { id: string; label: string; value: string; suffix: string | null };

/** One box of a case study's architecture: what the part is called and what it does. */
export type ArchComponent = { name: string; role: string | null; tech: string | null };

export type Decision = {
  question: string;
  decision: string | null;
  alternatives: string | null;
  reasoning: string | null;
  tradeoff: string | null;
};

export type CaseStudy = {
  problem: string | null;
  approach: string | null;
  architecture_image_url: string | null;
  architecture_caption: string | null;
  results: { label: string; value: string }[];
  components: ArchComponent[];
  decisions: Decision[];
  learnings: string | null;
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  cover_image_url: string | null;
  key_metric: string | null;
  key_metric_label: string | null;
  accent_color: string | null;
  tags: string[];
  role: string | null;
  period: string | null;
  github_url: string | null;
  live_url: string | null;
  featured: boolean;
  case_study: CaseStudy;
  seo_title: string | null;
  seo_description: string | null;
};

export type PubStatus = "published" | "accepted" | "under_review";

export type Publication = {
  id: string;
  title: string;
  authors: string | null;
  venue: string | null;
  year: number | null;
  pub_status: PubStatus;
  url: string | null;
  pdf_url: string | null;
  abstract: string | null;
  bibtex: string | null;
  related_project_id: string | null;
};

export type ExperienceKind = "work" | "research" | "hackathon" | "education";

export type Experience = {
  id: string;
  company: string;
  role: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  location: string | null;
  bullets: string[];
  logo_url: string | null;
  kind: ExperienceKind;
};

export type Skill = { id: string; name: string; category: string | null };

export type Service = {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
};

export type Testimonial = {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  quote: string;
  avatar_url: string | null;
};

export type ChangelogType = "new" | "improved" | "fixed";

export type ChangelogEntry = {
  id: string;
  entry_date: string;
  version: string | null;
  title: string;
  type: ChangelogType;
  description: string | null;
};

export type UsesItem = {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  link: string | null;
  recommended: boolean;
};

export type UsesCategory = { id: string; name: string; items: UsesItem[] };

/** The business card. A field Rahul has switched off arrives as null. */
export type Card = {
  photo_url: string | null;
  intro: string | null;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  website_url: string | null;
  resume_url: string | null;
};

/** The little the whole site needs to know about /beyond (previews and footer links). */
export type BeyondSummary = { quote: string | null; designs: number; posts: number };
export type FooterLink = { id: string; platform: string; url: string };

export type SiteData = {
  beyond: BeyondSummary;
  social: FooterLink[];
  changelog: ChangelogEntry[];
  uses: UsesCategory[];
  card: Card;
  explore: ExploreTile[];
  nextLinks: NextLinks[];
  settings: Settings;
  content: Record<string, string>;
  tiles: Tile[];
  currently: CurrentlyItem[];
  metrics: Metric[];
  projects: Project[];
  publications: Publication[];
  experience: Experience[];
  skills: Skill[];
  services: Service[];
  testimonials: Testimonial[];
};
