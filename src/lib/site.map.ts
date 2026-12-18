// Client-safe mapping from database rows to the DTOs the site renders. Shared by the
// public loader (site.server.ts) and the admin's draft preview and tile editor.
import { z } from "zod";
import { sectionTarget } from "./navigation";

import type { Database } from "@/integrations/supabase/types";
import type {
  Card,
  CaseStudy,
  ChangelogType,
  ExperienceKind,
  Project,
  PubStatus,
  Tile,
  TileType,
} from "./site.types";

type Tables = Database["public"]["Tables"];

const text = z
  .string()
  .nullish()
  .transform((v) => (v && v.trim() ? v : null));

const caseStudySchema = z
  .object({
    problem: text,
    approach: text,
    architecture_image_url: text,
    architecture_caption: text,
    learnings: text,
    results: z
      .array(z.object({ label: z.string(), value: z.string() }))
      .nullish()
      .transform((v) => v ?? []),
    components: z
      .array(z.object({ name: z.string(), role: text, tech: text }))
      .nullish()
      .transform((v) => (v ?? []).filter((c) => c.name.trim())),
    decisions: z
      .array(
        z.object({
          question: z.string(),
          decision: text,
          alternatives: text,
          reasoning: text,
          tradeoff: text,
        }),
      )
      .nullish()
      .transform((v) => (v ?? []).filter((d) => d.question.trim())),
  })
  .catch({
    problem: null,
    approach: null,
    architecture_image_url: null,
    architecture_caption: null,
    learnings: null,
    results: [],
    components: [],
    decisions: [],
  });

const tileContentSchema = z.object({ body: text, link: text }).catch({ body: null, link: null });

export const TILE_TYPES: readonly TileType[] = [
  "intro",
  "status",
  "now",
  "metrics",
  "paper",
  "stack",
  "currently",
  "custom",
];
export const PUB_STATUSES: readonly PubStatus[] = ["published", "accepted", "under_review"];
export const CHANGELOG_TYPES: readonly ChangelogType[] = ["new", "improved", "fixed"];
export const KINDS: readonly ExperienceKind[] = ["work", "research", "hackathon", "education"];

export function oneOf<T extends string>(list: readonly T[], value: string, fallback: T): T {
  return list.find((v) => v === value) ?? fallback;
}

export function mapTile(t: Tables["bento_tiles"]["Row"]): Tile {
  const c = tileContentSchema.parse(t.content);
  return {
    id: t.id,
    type: oneOf(TILE_TYPES, t.type, "custom"),
    link: sectionTarget(c.link),
    title: t.title,
    body: c.body,
    col_span: t.col_span,
    row_span: t.row_span,
  };
}

export function mapProject(p: Tables["projects"]["Row"]): Project {
  const cs: CaseStudy = caseStudySchema.parse(p.case_study);
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    cover_image_url: p.cover_image_url,
    key_metric: p.key_metric,
    key_metric_label: p.key_metric_label,
    accent_color: p.accent_color,
    tags: p.tags,
    role: p.role,
    period: p.period,
    github_url: p.github_url,
    live_url: p.live_url,
    featured: p.featured,
    case_study: cs,
    seo_title: p.seo_title,
    seo_description: p.seo_description,
  };
}

type CardRow = Pick<
  Tables["card_settings"]["Row"],
  | "photo_url"
  | "intro"
  | "phone"
  | "website_url"
  | "show_email"
  | "show_phone"
  | "show_linkedin"
  | "show_github"
  | "show_website"
  | "show_resume"
>;
type CardLinks = {
  email: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  resume_url: string | null;
};

/** Only the fields switched on leave the server; the phone number stays behind unless shown. */
export function mapCard(row: CardRow | null, links: CardLinks): Card {
  const on = (show: boolean | undefined, value: string | null | undefined) =>
    show && value?.trim() ? value.trim() : null;
  return {
    photo_url: row?.photo_url ?? null,
    intro: row?.intro ?? null,
    email: on(row?.show_email, links.email),
    phone: on(row?.show_phone, row?.phone),
    linkedin_url: on(row?.show_linkedin, links.linkedin_url),
    github_url: on(row?.show_github, links.github_url),
    website_url: on(row?.show_website, row?.website_url),
    resume_url: on(row?.show_resume, links.resume_url),
  };
}
