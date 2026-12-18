// Types and pure rules for the personal /beyond page, its lists, designs and writing.
import { richToPlain } from "./rich";

export const SECTION_KEYS = ["quote", "designs", "favorites", "writing", "elsewhere"] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
export type BeyondSection = { key: SectionKey; title: string; item_count: number | null };

export type Quote = { text: string; author: string | null };

export type Design = {
  id: string;
  title: string;
  image_url: string;
  /** Saved focal point ("x% y%"), used wherever the picture is cropped. */
  image_focus: string | null;
  alt: string | null;
  category: string | null;
  year: number | null;
  tools: string[];
  story: string | null;
};

export const LIST_LAYOUTS = ["poster", "portrait", "square", "logo", "text"] as const;
export type ListLayout = (typeof LIST_LAYOUTS)[number];

export type ListItem = {
  id: string;
  /** Position in the list, starting at 1. */
  rank: number;
  name: string;
  image_url: string | null;
  image_focus: string | null;
  alt: string | null;
  subtitle: string | null;
  note: string | null;
  link: string | null;
  tags: string[];
};

export type FavList = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  layout: ListLayout;
  show_ranks: boolean;
  /** How many visible items the whole list has; `items` may hold only the first few. */
  total: number;
  items: ListItem[];
};

export type FavGroup = { id: string; name: string; lists: FavList[] };

export type PostSummary = {
  slug: string;
  title: string;
  excerpt: string | null;
  cover_image_url: string | null;
  cover_alt: string | null;
  tags: string[];
  published_at: string;
  minutes: number;
};
export type Post = PostSummary & { body: string | null };

export type SocialLink = { id: string; platform: string; handle: string | null; url: string };

export type BeyondData = {
  sections: BeyondSection[];
  quote: Quote | null;
  designs: Design[];
  designsTotal: number;
  groups: FavGroup[];
  posts: PostSummary[];
  postsTotal: number;
  social: SocialLink[];
};

function hasContent(key: SectionKey, d: BeyondData): boolean {
  switch (key) {
    case "quote":
      return d.quote !== null;
    case "designs":
      return d.designs.length > 0;
    case "favorites":
      return d.groups.length > 0;
    case "writing":
      return d.posts.length > 0;
    case "elsewhere":
      return d.social.length > 0;
  }
}

/**
 * Which sections to draw, in Rahul's order. A section with nothing in it is left out, and
 * when nothing but the quote remains the page shows the quote alone with "More coming soon."
 */
export function beyondLayout(d: BeyondData): { sections: BeyondSection[]; onlyQuote: boolean } {
  const sections = d.sections.filter((s) => hasContent(s.key, d));
  const others = sections.filter((s) => s.key !== "quote");
  return others.length === 0 ? { sections: [], onlyQuote: true } : { sections, onlyQuote: false };
}

type RawList = Omit<FavList, "total" | "items"> & { group_id: string };

/** Lists with no items and groups with no lists are dropped, so no empty heading shows. */
export function groupLists(
  groups: { id: string; name: string }[],
  lists: RawList[],
  items: Record<string, { total: number; items: Omit<ListItem, "rank">[] }>,
): FavGroup[] {
  return groups
    .map((g) => ({
      id: g.id,
      name: g.name,
      lists: lists
        .filter((l) => l.group_id === g.id)
        .map(({ group_id: _group, ...l }) => {
          const found = items[l.id];
          return {
            ...l,
            total: found?.total ?? 0,
            items: rankItems(found?.items ?? []),
          };
        })
        .filter((l) => l.items.length > 0),
    }))
    .filter((g) => g.lists.length > 0);
}

/** Rank is simply the saved order: first item is 1. */
export function rankItems(items: Omit<ListItem, "rank">[]): ListItem[] {
  return items.map((item, i) => ({ ...item, rank: i + 1 }));
}

/** Items whose name, subtitle or tags contain the search text. */
export function searchItems(items: ListItem[], query: string | undefined): ListItem[] {
  const q = query?.trim().toLowerCase();
  if (!q) return items;
  return items.filter((i) =>
    [i.name, i.subtitle ?? "", ...i.tags].some((v) => v.toLowerCase().includes(q)),
  );
}

/** Every category used by the designs, in first-seen order. */
export function designCategories(designs: Design[]): string[] {
  return [...new Set(designs.map((d) => d.category).filter((c): c is string => Boolean(c)))];
}

/** Whole minutes to read a post at 200 words a minute; never less than one. */
export function readingMinutes(body: string | null | undefined): number {
  const words = richToPlain(body).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/** Posts are listed newest first, so "newer" is the one before and "older" the one after. */
export function adjacentPosts<T extends { slug: string }>(
  posts: T[],
  slug: string,
): { newer: T | null; older: T | null } {
  const i = posts.findIndex((p) => p.slug === slug);
  if (i < 0) return { newer: null, older: null };
  return { newer: posts[i - 1] ?? null, older: posts[i + 1] ?? null };
}

/** Next index when stepping through a gallery; wraps at both ends. */
export function stepIndex(index: number, delta: number, length: number): number {
  return length === 0 ? 0 : (index + delta + length) % length;
}

export const SOCIAL_ICONS = [
  "github",
  "linkedin",
  "x",
  "instagram",
  "youtube",
  "dribbble",
  "figma",
  "twitch",
  "facebook",
  "rss",
  "mail",
] as const;
export type SocialIcon = (typeof SOCIAL_ICONS)[number] | "link";

/** Picks the icon from the platform name, falling back to the link's address. */
export function socialIcon(platform: string, url: string): SocialIcon {
  const text = `${platform} ${url}`.toLowerCase();
  if (url.startsWith("mailto:") || /\b(e-?mail|newsletter)\b/.test(text)) return "mail";
  const named = SOCIAL_ICONS.find((k) => k !== "x" && text.includes(k));
  if (named) return named;
  const isX = platform.trim().toLowerCase() === "x" || /twitter|\/\/(www\.)?x\.com/.test(text);
  return isX ? "x" : "link";
}

export function formatPostDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
