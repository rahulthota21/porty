import { queryOptions } from "@tanstack/react-query";

import { getSite } from "./site.functions";
import type { Experience, Project, Publication, SiteData } from "./site.types";

export const siteQuery = queryOptions({
  queryKey: ["site"],
  queryFn: () => getSite(),
  staleTime: 60_000,
});

/** Text for a UI label, from the content_blocks table. */
export function t(content: Record<string, string>, key: string): string {
  return content[key] ?? "";
}

const HEX = /^#[0-9a-fA-F]{6}$/;
export function safeHex(value: string | null | undefined, fallback = "#0F766E"): string {
  return value && HEX.test(value) ? value : fallback;
}

/** Splits "91.4" or "Top 8" into the text around its first number, for the count-up. */
export function splitNumber(value: string): {
  prefix: string;
  number: number | null;
  decimals: number;
  rest: string;
} {
  const m = /-?\d+(?:\.(\d+))?/.exec(value);
  if (!m) return { prefix: value, number: null, decimals: 0, rest: "" };
  return {
    prefix: value.slice(0, m.index),
    number: Number(m[0]),
    decimals: m[1]?.length ?? 0,
    rest: value.slice(m.index + m[0].length),
  };
}

export function formatRange(
  start: string | null,
  end: string | null,
  isCurrent: boolean,
  presentLabel: string,
  yearsOnly: boolean,
): string {
  const fmt = (d: string) => {
    const date = new Date(`${d}T00:00:00Z`);
    return yearsOnly
      ? String(date.getUTCFullYear())
      : date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
  };
  const a = start ? fmt(start) : "";
  const b = isCurrent ? presentLabel : end ? fmt(end) : "";
  if (a && b && a !== b) return `${a} – ${b}`;
  return a || b;
}

/** The public address of the site; canonical links, share URLs and the sitemap use it. */
export const SITE_URL = "https://rahulthota.dev";

export function canonical(path: string) {
  return [{ rel: "canonical", href: `${SITE_URL}${path}` }];
}

export function pageMeta(title: string, description: string, path: string) {
  return [
    { property: "og:url", content: `${SITE_URL}${path}` },
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
}

export function pageTitle(data: SiteData | undefined, key: string): string {
  if (!data) return "Portfolio";
  const label = t(data.content, key);
  return label ? `${label} — ${data.settings.name}` : data.settings.name;
}

/** Every tag used by the given projects, in first-seen order. */
export function allTags(projects: Project[]): string[] {
  return [...new Set(projects.flatMap((p) => p.tags))];
}

/** Projects carrying the tag; every project when no tag is chosen. */
export function filterByTag(projects: Project[], tag: string | undefined): Project[] {
  return tag ? projects.filter((p) => p.tags.includes(tag)) : projects;
}

/** Plain-text citation built from the stored fields; empty parts are left out. */
export function formatCitation(p: Publication): string {
  const tail = [p.venue, p.year ? String(p.year) : null].filter(Boolean).join(", ");
  return [p.authors, p.title, tail]
    .filter(Boolean)
    .map((part) => `${String(part).replace(/\.$/, "")}.`)
    .join(" ");
}

/** The stored BibTeX entry, or one generated from the stored fields when none is saved. */
export function toBibtex(p: Publication): string {
  if (p.bibtex?.trim()) return p.bibtex.trim();
  const firstWord = (p.title.split(/[^A-Za-z0-9]+/).find(Boolean) ?? "paper").toLowerCase();
  const fields = [
    ["title", p.title],
    // BibTeX separates authors with "and"; the stored list uses commas.
    [
      "author",
      p.authors
        ?.split(",")
        .map((a) => a.trim())
        .filter(Boolean)
        .join(" and ") ?? null,
    ],
    ["booktitle", p.venue],
    ["year", p.year ? String(p.year) : null],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  return `@inproceedings{${firstWord}${p.year ?? ""},\n${fields
    .map(([k, v]) => `  ${k} = {${v}}`)
    .join(",\n")}\n}`;
}

/** Newest first, like a commit log: current roles on top, then by start date. */
export function sortTimeline(items: Experience[]): Experience[] {
  return [...items].sort((a, b) => {
    if (a.is_current !== b.is_current) return a.is_current ? -1 : 1;
    return (b.start_date ?? "").localeCompare(a.start_date ?? "");
  });
}
