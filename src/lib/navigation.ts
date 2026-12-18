import type { SiteData, Project } from "./site.types";

export const SECTIONS = ["work", "research", "experience", "contact", "beyond"] as const;
export type SectionTarget = (typeof SECTIONS)[number];
export const SECTION_PATHS = {
  work: "/work",
  research: "/research",
  experience: "/experience",
  contact: "/contact",
  beyond: "/beyond",
} as const;
export type NextTarget = SectionTarget | "next_project" | "none";
export type PageKey =
  "home" | "work" | "project" | "research" | "experience" | "contact" | "beyond";
export type ExploreTile = {
  id: string;
  target: SectionTarget;
  label: string;
  preview_template: string;
  sort_order: number;
  visible: boolean;
};
export type NextLinks = {
  id: string;
  page: PageKey;
  first_target: NextTarget;
  second_target: NextTarget;
};
export function sectionTarget(value: unknown): SectionTarget | null {
  return SECTIONS.find((s) => s === value) ?? null;
}

/** Templates may reference only public, visible content from the site's bundle. */
export function previewText(template: string, site: SiteData): string {
  const current =
    site.experience.find((e) => e.is_current && e.kind === "work") ??
    site.experience.find((e) => e.is_current);
  const values: Record<string, string> = {
    projects: String(site.projects.length),
    latest_project: site.projects[0]?.title ?? "",
    papers: String(site.publications.length),
    published: String(site.publications.filter((p) => p.pub_status === "published").length),
    company: current?.company ?? "",
    role: current?.role ?? "",
    status: site.settings.status_text ?? "",
    quote: site.beyond.quote ?? "",
    designs: String(site.beyond.designs),
    posts: String(site.beyond.posts),
  };
  return template.replace(/\{([a-z_]+)\}/g, (_match: string, key: string) => values[key] ?? "");
}
export function pageKey(pathname: string): PageKey | null {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path === "/") return "home";
  if (path.startsWith("/work/")) return "project";
  // The designs, lists and writing pages all belong to the personal section.
  if (/^\/(beyond|blog)(\/|$)/.test(path)) return "beyond";
  return SECTIONS.find((s) => `/${s}` === path) ?? null;
}
export type NextDestination =
  { target: SectionTarget } | { target: "next_project"; project: Project };

/** Deduplicate links, omit the current section, and never lead a visitor to their current project. */
export function nextDestinations(
  config: NextLinks,
  projects: Project[],
  slug?: string,
): NextDestination[] {
  const out: NextDestination[] = [];
  for (const target of [config.first_target, config.second_target]) {
    if (target === "none" || target === config.page || out.some((d) => d.target === target))
      continue;
    if (target !== "next_project") {
      out.push({ target });
      continue;
    }
    const index = projects.findIndex((p) => p.slug === slug);
    const project =
      index >= 0 && projects.length > 1 ? projects[(index + 1) % projects.length] : null;
    if (project) out.push({ target, project });
    else if (!out.some((d) => d.target === "work")) out.push({ target: "work" });
  }
  return out;
}

/** The dock replaces the original navbar area, not the sticky navbar's styling. */
export function dockVisible(
  enabled: boolean,
  pastHeader: boolean,
  footerVisible: boolean,
): boolean {
  return enabled && pastHeader && !footerVisible;
}
