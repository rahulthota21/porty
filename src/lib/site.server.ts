import { createClient } from "@supabase/supabase-js";

import { adminClient, anonKey, supabaseUrl } from "./supabase/admin.server";
import { keyFetch } from "./supabase/key-fetch";
import type { Database } from "@/integrations/supabase/types";
import { orderPublications } from "./publication-order";
import {
  CHANGELOG_TYPES,
  KINDS,
  mapCard,
  mapProject,
  mapTile,
  oneOf,
  PUB_STATUSES,
} from "./site.map";
import type { ExploreTile, NextLinks } from "./navigation";
import type { SiteData } from "./site.types";

// Server-side client with the publishable key: it reads and writes as an anonymous
// visitor, so row-level security decides what the site can show.
export function publicClient() {
  const key = anonKey();
  return createClient<Database>(supabaseUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: keyFetch(key) },
  });
}

const SETTINGS_COLUMNS =
  "dock_enabled,effect_spotlight,effect_decode,name,headline,intro,role_label,status_text,status_available,location,timezone,email,linkedin_url,github_url,github_username,resume_url,cal_url,accent_color,seo_title,seo_description,og_image_url";

export async function fetchSite(): Promise<SiteData> {
  const db = publicClient();
  const [
    settings,
    blocks,
    tiles,
    metrics,
    projects,
    publications,
    experience,
    skills,
    services,
    testimonials,
    explore,
    nextLinks,
    currently,
    changelog,
    usesCategories,
    usesItems,
    card,
    quote,
    designCount,
    postCount,
    social,
  ] = await Promise.all([
    // site_settings is closed to the Data API (it holds an email address), so it is read
    // with the server-only client; only the columns the site shows are selected.
    adminClient().from("site_settings").select(SETTINGS_COLUMNS).limit(1).maybeSingle(),
    db.from("content_blocks").select("key,value"),
    db.from("bento_tiles").select("*").eq("visible", true).order("sort_order"),
    db.from("metrics").select("*").eq("visible", true).order("sort_order"),
    db.from("projects").select("*").eq("status", "published").order("sort_order"),
    orderPublications(db.from("publications").select("*").eq("visible", true)),
    db.from("experience").select("*").eq("visible", true).order("sort_order"),
    db.from("skills").select("*").eq("visible", true).order("sort_order"),
    db.from("services").select("*").eq("visible", true).order("sort_order"),
    db.from("testimonials").select("*").eq("visible", true).order("sort_order"),
    db.from("explore_tiles").select("*").eq("visible", true).order("sort_order"),
    db.from("next_links").select("*"),
    db.from("currently_items").select("id,label,value").eq("visible", true).order("sort_order"),
    db
      .from("changelog_entries")
      .select("id,entry_date,version,title,type,description")
      .eq("visible", true)
      .order("entry_date", { ascending: false })
      .order("sort_order"),
    db.from("uses_categories").select("id,name").eq("visible", true).order("sort_order"),
    db
      .from("uses_items")
      .select("id,category_id,name,description,image_url,link,recommended")
      .eq("visible", true)
      .order("sort_order"),
    // Closed to the Data API like site_settings: it can hold a phone number.
    adminClient()
      .from("card_settings")
      .select(
        "photo_url,intro,phone,website_url,show_email,show_phone,show_linkedin,show_github,show_website,show_resume",
      )
      .order("created_at")
      .limit(1)
      .maybeSingle(),
    db
      .from("quotes")
      .select("text")
      .eq("visible", true)
      .order("featured", { ascending: false })
      .order("sort_order")
      .limit(1)
      .maybeSingle(),
    db
      .from("designs")
      .select("id", { count: "exact", head: true })
      .eq("visible", true)
      .not("image_url", "is", null),
    db.from("posts").select("id", { count: "exact", head: true }).eq("status", "published"),
    db
      .from("social_links")
      .select("id,platform,url")
      .eq("visible", true)
      .eq("show_in_footer", true)
      .order("sort_order"),
  ]);

  const failed = [
    settings,
    blocks,
    tiles,
    metrics,
    projects,
    publications,
    experience,
    skills,
    services,
    testimonials,
    explore,
    nextLinks,
    currently,
    changelog,
    usesCategories,
    usesItems,
    card,
    quote,
    designCount,
    postCount,
    social,
  ]
    .map((r) => r.error)
    .find((e) => e);
  if (failed) {
    console.error("site data query failed", failed.message);
    throw new Error("Could not load site content");
  }

  const s = settings.data;
  const content: Record<string, string> = {};
  for (const b of blocks.data ?? []) content[b.key] = b.value;

  return {
    beyond: {
      quote: quote.data?.text ?? null,
      designs: designCount.count ?? 0,
      posts: postCount.count ?? 0,
    },
    social: social.data ?? [],
    changelog: (changelog.data ?? []).map((c) => ({
      ...c,
      type: oneOf(CHANGELOG_TYPES, c.type, "new"),
    })),
    // A category with nothing visible in it is left out, so no empty heading shows.
    uses: (usesCategories.data ?? [])
      .map((c) => ({
        id: c.id,
        name: c.name,
        items: (usesItems.data ?? [])
          .filter((i) => i.category_id === c.id)
          .map(({ category_id: _category, ...item }) => item),
      }))
      .filter((c) => c.items.length > 0),
    card: mapCard(card.data, {
      email: s?.email ?? null,
      linkedin_url: s?.linkedin_url ?? null,
      github_url: s?.github_url ?? null,
      resume_url: s?.resume_url ?? null,
    }),
    explore: (explore.data ?? []) as ExploreTile[],
    nextLinks: (nextLinks.data ?? []) as NextLinks[],
    settings: {
      dock_enabled: s?.dock_enabled ?? false,
      effect_spotlight: s?.effect_spotlight ?? false,
      effect_decode: s?.effect_decode ?? false,
      name: s?.name ?? "",
      headline: s?.headline ?? null,
      intro: s?.intro ?? null,
      role_label: s?.role_label ?? null,
      status_text: s?.status_text ?? null,
      status_available: s?.status_available ?? false,
      location: s?.location ?? null,
      timezone: s?.timezone ?? null,
      email: s?.email ?? null,
      linkedin_url: s?.linkedin_url ?? null,
      github_url: s?.github_url ?? null,
      github_username: s?.github_username ?? null,
      resume_url: s?.resume_url ?? null,
      cal_url: s?.cal_url ?? null,
      accent_color: s?.accent_color ?? "#0F766E",
      seo_title: s?.seo_title ?? null,
      seo_description: s?.seo_description ?? null,
      og_image_url: s?.og_image_url ?? null,
    },
    content,
    tiles: (tiles.data ?? []).map(mapTile),
    currently: currently.data ?? [],
    metrics: (metrics.data ?? []).map((m) => ({
      id: m.id,
      label: m.label,
      value: m.value,
      suffix: m.suffix,
    })),
    projects: (projects.data ?? []).map(mapProject),
    publications: (publications.data ?? []).map((p) => ({
      id: p.id,
      title: p.title,
      authors: p.authors,
      venue: p.venue,
      year: p.year,
      pub_status: oneOf(PUB_STATUSES, p.pub_status, "under_review"),
      url: p.url,
      pdf_url: p.pdf_url,
      abstract: p.abstract,
      bibtex: p.bibtex,
      related_project_id: p.related_project_id,
    })),
    experience: (experience.data ?? []).map((e) => ({
      id: e.id,
      company: e.company,
      role: e.role,
      start_date: e.start_date,
      end_date: e.end_date,
      is_current: e.is_current,
      location: e.location,
      bullets: e.bullets,
      logo_url: e.logo_url,
      kind: oneOf(KINDS, e.kind, "work"),
    })),
    skills: (skills.data ?? []).map((k) => ({ id: k.id, name: k.name, category: k.category })),
    services: (services.data ?? []).map((v) => ({
      id: v.id,
      title: v.title,
      description: v.description,
      icon: v.icon,
    })),
    testimonials: (testimonials.data ?? []).map((v) => ({
      id: v.id,
      name: v.name,
      role: v.role,
      company: v.company,
      quote: v.quote,
      avatar_url: v.avatar_url,
    })),
  };
}

export type MessageInput = {
  name: string;
  email: string;
  company: string | null;
  message: string;
};

// Visitors may insert a message but never read one back, so the id is made here.
export async function insertMessage(input: MessageInput): Promise<string | null> {
  const id = crypto.randomUUID();
  const { error } = await publicClient()
    .from("messages")
    .insert({ id, ...input });
  if (error) {
    console.error("message insert failed", error.message);
    return null;
  }
  return id;
}
