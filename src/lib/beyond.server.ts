import { oneOf } from "./site.map";
import { publicClient } from "./site.server";
import {
  groupLists,
  LIST_LAYOUTS,
  rankItems,
  readingMinutes,
  SECTION_KEYS,
  type BeyondData,
  type Design,
  type FavList,
  type Post,
  type PostSummary,
} from "./beyond";

// Everything here is read as an anonymous visitor, so row-level security decides what shows.

const DESIGN_COLUMNS = "id,title,image_url,image_focus,alt,category,year,tools,story";
const ITEM_COLUMNS = "id,name,image_url,image_focus,alt,subtitle,note,link,tags";
const POST_COLUMNS = "slug,title,excerpt,cover_image_url,cover_alt,tags,published_at,body";

function check(error: { message: string } | null): void {
  if (error) {
    console.error("beyond query failed", error.message);
    throw new Error("Could not load content");
  }
}

function toDesigns(rows: (Omit<Design, "image_url"> & { image_url: string | null })[]): Design[] {
  return rows.flatMap((d) => (d.image_url ? [{ ...d, image_url: d.image_url }] : []));
}

function summary(p: Omit<Post, "minutes">): PostSummary {
  const { body, ...rest } = p;
  return { ...rest, minutes: readingMinutes(body) };
}

export async function fetchBeyond(): Promise<BeyondData> {
  const db = publicClient();
  const [sections, quote, groups, lists, social] = await Promise.all([
    db
      .from("beyond_sections")
      .select("key,title,item_count")
      .eq("visible", true)
      .order("sort_order"),
    db
      .from("quotes")
      .select("text,author")
      .eq("visible", true)
      .order("featured", { ascending: false })
      .order("sort_order")
      .limit(1)
      .maybeSingle(),
    db.from("list_groups").select("id,name").eq("visible", true).order("sort_order"),
    db
      .from("lists")
      .select("id,group_id,slug,title,description,layout,show_ranks,preview_count")
      .eq("visible", true)
      .order("sort_order"),
    db
      .from("social_links")
      .select("id,platform,handle,url")
      .eq("visible", true)
      .eq("show_on_beyond", true)
      .order("sort_order"),
  ]);
  for (const r of [sections, quote, groups, lists, social]) check(r.error);

  const shown = (sections.data ?? []).map((s) => ({
    key: oneOf(SECTION_KEYS, s.key, "quote"),
    title: s.title,
    item_count: s.item_count,
  }));
  const count = (key: string, fallback: number) =>
    Math.max(1, shown.find((s) => s.key === key)?.item_count ?? fallback);

  const [designs, posts, ...previews] = await Promise.all([
    db
      .from("designs")
      .select(DESIGN_COLUMNS, { count: "exact" })
      .eq("visible", true)
      .eq("featured", true)
      .not("image_url", "is", null)
      .order("sort_order")
      .limit(count("designs", 6)),
    db
      .from("posts")
      .select(POST_COLUMNS, { count: "exact" })
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .order("sort_order")
      .limit(count("writing", 3)),
    ...(lists.data ?? []).map((l) =>
      db
        .from("list_items")
        .select(ITEM_COLUMNS, { count: "exact" })
        .eq("list_id", l.id)
        .eq("visible", true)
        .order("sort_order")
        .limit(Math.max(1, l.preview_count)),
    ),
  ]);
  check(designs.error);
  check(posts.error);
  const items: Record<
    string,
    { total: number; items: NonNullable<(typeof previews)[number]["data"]> }
  > = {};
  (lists.data ?? []).forEach((l, i) => {
    const r = previews[i];
    if (!r) return;
    check(r.error);
    items[l.id] = { total: r.count ?? r.data?.length ?? 0, items: r.data ?? [] };
  });

  return {
    sections: shown,
    quote: quote.data,
    designs: toDesigns(designs.data ?? []),
    designsTotal: designs.count ?? 0,
    groups: groupLists(
      groups.data ?? [],
      (lists.data ?? []).map(({ preview_count: _n, ...l }) => ({
        ...l,
        layout: oneOf(LIST_LAYOUTS, l.layout, "poster"),
      })),
      items,
    ),
    posts: (posts.data ?? []).map(summary),
    postsTotal: posts.count ?? 0,
    social: social.data ?? [],
  };
}

export async function fetchDesigns(): Promise<Design[]> {
  const { data, error } = await publicClient()
    .from("designs")
    .select(DESIGN_COLUMNS)
    .eq("visible", true)
    .not("image_url", "is", null)
    .order("sort_order")
    .limit(500);
  check(error);
  return toDesigns(data ?? []);
}

/** One whole list by its address; null when it does not exist or is hidden. */
export async function fetchList(slug: string): Promise<FavList | null> {
  const db = publicClient();
  const { data: list, error } = await db
    .from("lists")
    .select("id,slug,title,description,layout,show_ranks")
    .eq("slug", slug)
    .eq("visible", true)
    .maybeSingle();
  check(error);
  if (!list) return null;
  const items = await db
    .from("list_items")
    .select(ITEM_COLUMNS)
    .eq("list_id", list.id)
    .eq("visible", true)
    .order("sort_order")
    .limit(1000);
  check(items.error);
  const ranked = rankItems(items.data ?? []);
  return {
    ...list,
    layout: oneOf(LIST_LAYOUTS, list.layout, "poster"),
    total: ranked.length,
    items: ranked,
  };
}

export async function fetchPosts(): Promise<PostSummary[]> {
  const { data, error } = await publicClient()
    .from("posts")
    .select(POST_COLUMNS)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .order("sort_order")
    .limit(500);
  check(error);
  return (data ?? []).map(summary);
}

export async function fetchPost(slug: string): Promise<Post | null> {
  const { data, error } = await publicClient()
    .from("posts")
    .select(POST_COLUMNS)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  check(error);
  return data ? { ...data, minutes: readingMinutes(data.body) } : null;
}
