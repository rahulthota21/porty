// Admin portal data layer. Everything goes through the browser Supabase client as the
// signed-in user, so the database (is_admin() in row-level security) decides what is allowed.
import type { SupabaseClient } from "@supabase/supabase-js";
import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/lib/supabase/client";
import { toWebp } from "./image";

/** Untyped handle for the generic section code, which picks its table at runtime. */
export const adminDb: SupabaseClient = supabase as unknown as SupabaseClient;

export type Row = Record<string, unknown> & { id: string };

export type FieldKind =
  | "text"
  | "textarea"
  | "rich"
  | "mono"
  | "number"
  | "switch"
  | "date"
  | "tags"
  | "lines"
  | "image"
  | "file"
  | "color"
  | "select"
  | "results"
  | "components"
  | "decisions"
  | "category"
  | "ref"
  | "focal"
  | "project";

export type Field = {
  name: string;
  label: string;
  kind: FieldKind;
  /** Name of the JSON column this field lives inside, e.g. "case_study". */
  json?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
  help?: string;
  group?: string;
  /** For kind "ref": the table whose rows can be picked, and the column shown for each. */
  ref?: { table: string; label: string };
  /** For kind "focal": the image column whose picture the point is chosen on. */
  of?: string;
  /** For images: shrink to this many pixels on the longest side and convert to WebP on upload. */
  webp?: number;
};

export type Section = {
  key: string;
  table: string;
  title: string;
  singular: string;
  titleField: string;
  subtitleFields: string[];
  /** Column behind the list's on/off switch. */
  visibility: "visible" | "status";
  fields: Field[];
  defaults: Record<string, unknown>;
  /** Rows belong to a parent (list items → a list): the page shows one parent at a time. */
  parent?: { field: string; table: string; label: string; noun: string };
  /** Column filled by "Bulk add", one new row per pasted line. */
  bulk?: string;
  /** Column that should hold an image; rows without one are flagged. */
  flagMissing?: string;
  /** Rows can be opened in an admin-only preview, hidden and draft ones included. */
  preview?: "project" | "post" | "design";
  /** Public page for this section, linked from its heading. */
  viewPath?: "/beyond" | "/beyond/designs" | "/blog";
};

const SERVICE_ICONS = [
  "bot",
  "brain",
  "cloud",
  "code",
  "database",
  "flask",
  "layers",
  "chart",
  "server",
  "shield",
  "sparkles",
  "workflow",
];

const opts = (values: string[]) =>
  values.map((v) => ({
    value: v,
    label: v.charAt(0).toUpperCase() + v.slice(1).replace(/_/g, " "),
  }));

export const SECTIONS: Section[] = [
  {
    key: "metrics",
    table: "metrics",
    title: "Metrics",
    singular: "metric",
    titleField: "label",
    subtitleFields: ["value", "suffix"],
    visibility: "visible",
    defaults: { label: "", value: "", suffix: null, visible: true },
    fields: [
      { name: "label", label: "Label", kind: "text", required: true },
      { name: "value", label: "Value", kind: "text", required: true, help: "e.g. 91.4" },
      { name: "suffix", label: "Suffix", kind: "text", help: "e.g. % or +" },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
  {
    key: "projects",
    table: "projects",
    title: "Projects",
    singular: "project",
    titleField: "title",
    subtitleFields: ["slug"],
    visibility: "status",
    preview: "project",
    defaults: {
      title: "",
      slug: "",
      summary: null,
      status: "draft",
      featured: false,
      tags: [],
      case_study: {},
    },
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      {
        name: "slug",
        label: "Address",
        kind: "text",
        required: true,
        help: "Lowercase letters, numbers and dashes. The page lives at /work/<address>.",
      },
      { name: "summary", label: "Summary", kind: "textarea" },
      {
        name: "status",
        label: "Status",
        kind: "select",
        options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
        ],
      },
      { name: "featured", label: "Featured on homepage", kind: "switch" },
      { name: "cover_image_url", label: "Cover image", kind: "image" },
      { name: "key_metric", label: "Key metric", kind: "text", help: "e.g. 91.4%" },
      { name: "key_metric_label", label: "Key metric label", kind: "text" },
      { name: "accent_color", label: "Accent color", kind: "color" },
      { name: "tags", label: "Tags", kind: "tags" },
      { name: "role", label: "Role", kind: "text" },
      { name: "period", label: "Period", kind: "text" },
      { name: "github_url", label: "GitHub link", kind: "text" },
      { name: "live_url", label: "Live link", kind: "text" },
      { name: "problem", label: "Problem", kind: "rich", json: "case_study", group: "Case study" },
      { name: "approach", label: "Approach", kind: "rich", json: "case_study" },
      {
        name: "architecture_image_url",
        label: "Architecture image",
        kind: "image",
        json: "case_study",
      },
      {
        name: "architecture_caption",
        label: "Architecture caption",
        kind: "text",
        json: "case_study",
      },
      {
        name: "components",
        label: "Architecture components",
        kind: "components",
        json: "case_study",
        help: "Shown as a grid of cards under the architecture image.",
      },
      {
        name: "decisions",
        label: "Decision log",
        kind: "decisions",
        json: "case_study",
        help: "Shown after Architecture.",
      },
      { name: "results", label: "Results", kind: "results", json: "case_study" },
      { name: "learnings", label: "What I'd do differently", kind: "rich", json: "case_study" },
      { name: "seo_title", label: "Search title", kind: "text", group: "Search and sharing" },
      { name: "seo_description", label: "Search description", kind: "textarea" },
    ],
  },
  {
    key: "research",
    table: "publications",
    title: "Research",
    singular: "paper",
    titleField: "title",
    subtitleFields: ["venue", "year"],
    visibility: "visible",
    defaults: { title: "", pub_status: "under_review", visible: true },
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "authors", label: "Authors", kind: "text", help: "Separated by commas, in order." },
      { name: "venue", label: "Venue", kind: "text" },
      { name: "year", label: "Year", kind: "number" },
      {
        name: "pub_status",
        label: "Status",
        kind: "select",
        options: [
          { value: "published", label: "Published" },
          { value: "accepted", label: "Accepted" },
          { value: "under_review", label: "Under review" },
        ],
      },
      { name: "url", label: "Link", kind: "text" },
      { name: "pdf_url", label: "PDF", kind: "file" },
      { name: "abstract", label: "Abstract", kind: "rich" },
      { name: "bibtex", label: "BibTeX", kind: "mono", help: "Leave empty to generate one." },
      { name: "related_project_id", label: "Related project", kind: "project" },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
  {
    key: "experience",
    table: "experience",
    title: "Experience",
    singular: "entry",
    titleField: "role",
    subtitleFields: ["company", "kind"],
    visibility: "visible",
    defaults: {
      company: "",
      role: "",
      kind: "work",
      is_current: false,
      bullets: [],
      visible: true,
    },
    fields: [
      { name: "role", label: "Role", kind: "text", required: true },
      { name: "company", label: "Company or organisation", kind: "text", required: true },
      {
        name: "kind",
        label: "Kind",
        kind: "select",
        options: opts(["work", "research", "hackathon", "education"]),
        help: "Work is the main line; research and hackathons branch off it.",
      },
      { name: "start_date", label: "Start date", kind: "date" },
      { name: "end_date", label: "End date", kind: "date" },
      { name: "is_current", label: "Current", kind: "switch" },
      { name: "location", label: "Location", kind: "text" },
      { name: "bullets", label: "Bullet points", kind: "lines" },
      { name: "logo_url", label: "Logo", kind: "image" },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
  {
    key: "currently",
    table: "currently_items",
    title: "Currently",
    singular: "line",
    titleField: "value",
    subtitleFields: ["label"],
    visibility: "visible",
    defaults: { label: "", value: "", visible: true },
    fields: [
      { name: "label", label: "Label", kind: "text", required: true, help: "e.g. Learning" },
      { name: "value", label: "Text", kind: "text", required: true, help: "e.g. AWS Advanced" },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
  {
    key: "skills",
    table: "skills",
    title: "Skills",
    singular: "skill",
    titleField: "name",
    subtitleFields: ["category"],
    visibility: "visible",
    defaults: { name: "", category: null, visible: true },
    fields: [
      { name: "name", label: "Name", kind: "text", required: true },
      { name: "category", label: "Category", kind: "text" },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
  {
    key: "achievements",
    table: "achievements",
    title: "Achievements",
    singular: "achievement",
    titleField: "title",
    subtitleFields: ["date"],
    visibility: "visible",
    defaults: { title: "", visible: true },
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "description", label: "Description", kind: "textarea" },
      { name: "date", label: "Date", kind: "date" },
      { name: "link", label: "Link", kind: "text" },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
  {
    key: "services",
    table: "services",
    title: "Services",
    singular: "service",
    titleField: "title",
    subtitleFields: ["icon"],
    visibility: "visible",
    defaults: { title: "", icon: "sparkles", visible: true },
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "description", label: "Description", kind: "textarea" },
      { name: "icon", label: "Icon", kind: "select", options: opts(SERVICE_ICONS) },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
  {
    key: "testimonials",
    table: "testimonials",
    title: "Testimonials",
    singular: "testimonial",
    titleField: "name",
    subtitleFields: ["role", "company"],
    visibility: "visible",
    defaults: { name: "", quote: "", visible: true },
    fields: [
      { name: "name", label: "Name", kind: "text", required: true },
      { name: "role", label: "Role", kind: "text" },
      { name: "company", label: "Company", kind: "text" },
      { name: "quote", label: "Quote", kind: "textarea", required: true },
      { name: "avatar_url", label: "Photo", kind: "image" },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
  {
    key: "changelog",
    table: "changelog_entries",
    title: "Changelog",
    singular: "entry",
    titleField: "title",
    subtitleFields: ["entry_date", "type", "version"],
    visibility: "visible",
    defaults: { title: "", type: "new", visible: true },
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "entry_date", label: "Date", kind: "date", help: "Empty uses today." },
      { name: "version", label: "Version", kind: "text", help: "Optional, e.g. v1.2" },
      { name: "type", label: "Type", kind: "select", options: opts(["new", "improved", "fixed"]) },
      { name: "description", label: "Description", kind: "textarea" },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
  {
    key: "uses-categories",
    table: "uses_categories",
    title: "Uses: categories",
    singular: "category",
    titleField: "name",
    subtitleFields: [],
    visibility: "visible",
    defaults: { name: "", visible: true },
    fields: [
      { name: "name", label: "Name", kind: "text", required: true },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
  {
    key: "uses-items",
    table: "uses_items",
    title: "Uses: tools",
    singular: "tool",
    titleField: "name",
    subtitleFields: ["link"],
    visibility: "visible",
    defaults: { name: "", category_id: null, recommended: false, visible: true },
    fields: [
      { name: "name", label: "Name", kind: "text", required: true },
      { name: "category_id", label: "Category", kind: "category", required: true },
      { name: "description", label: "Description", kind: "textarea" },
      { name: "image_url", label: "Image", kind: "image" },
      { name: "link", label: "Link", kind: "text" },
      { name: "recommended", label: "Recommended badge", kind: "switch" },
      { name: "visible", label: "Visible on site", kind: "switch" },
    ],
  },
];

const VISIBLE: Field = { name: "visible", label: "Visible on site", kind: "switch" };
const ADDRESS_HELP = "Lowercase letters, numbers and dashes.";

/** The personal /beyond page: its own group in the sidebar. */
export const BEYOND_SECTIONS: Section[] = [
  {
    key: "beyond-sections",
    table: "beyond_sections",
    title: "Page sections",
    singular: "section",
    titleField: "title",
    subtitleFields: ["key"],
    visibility: "visible",
    viewPath: "/beyond",
    defaults: { key: "designs", title: "", visible: true },
    fields: [
      {
        name: "key",
        label: "Section",
        kind: "select",
        options: [
          { value: "quote", label: "Quote and intro" },
          { value: "designs", label: "Designs" },
          { value: "favorites", label: "Favorites" },
          { value: "writing", label: "Writing" },
          { value: "elsewhere", label: "Find me elsewhere" },
        ],
        help: "Each section exists once. Drag the list to reorder the page.",
      },
      { name: "title", label: "Heading", kind: "text" },
      {
        name: "item_count",
        label: "Items shown",
        kind: "number",
        help: "How many designs or posts appear on /beyond. Other sections ignore it.",
      },
      VISIBLE,
    ],
  },
  {
    key: "quotes",
    table: "quotes",
    title: "Quotes",
    singular: "quote",
    titleField: "text",
    subtitleFields: ["author"],
    visibility: "visible",
    viewPath: "/beyond",
    defaults: { text: "", featured: false, visible: true },
    fields: [
      { name: "text", label: "Quote", kind: "textarea", required: true },
      { name: "author", label: "Author", kind: "text" },
      {
        name: "featured",
        label: "Featured",
        kind: "switch",
        help: "The featured quote is the one shown; with several, the first in the list wins.",
      },
      VISIBLE,
    ],
  },
  {
    key: "designs",
    table: "designs",
    title: "Designs",
    singular: "design",
    titleField: "title",
    subtitleFields: ["category", "year"],
    visibility: "visible",
    flagMissing: "image_url",
    preview: "design",
    viewPath: "/beyond/designs",
    defaults: { title: "", tools: [], featured: true, visible: true },
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      {
        name: "image_url",
        label: "Image",
        kind: "image",
        webp: 2000,
        help: "Shrunk to 2000px and saved as WebP. A design without an image is not shown.",
      },
      {
        name: "image_focus",
        label: "Focal point",
        kind: "focal",
        of: "image_url",
        help: "Click the part that matters most. It stays in view wherever the design is cropped; the wall and the viewer show designs whole.",
      },
      {
        name: "alt",
        label: "Alt text",
        kind: "text",
        help: "Describes the image for screen readers.",
      },
      { name: "category", label: "Category", kind: "text", help: "Becomes a filter chip." },
      { name: "year", label: "Year", kind: "number" },
      { name: "tools", label: "Tools", kind: "tags" },
      { name: "story", label: "Story", kind: "textarea" },
      { name: "featured", label: "Featured on /beyond", kind: "switch" },
      VISIBLE,
    ],
  },
  {
    key: "list-groups",
    table: "list_groups",
    title: "Favorites: groups",
    singular: "group",
    titleField: "name",
    subtitleFields: [],
    visibility: "visible",
    viewPath: "/beyond",
    defaults: { name: "", visible: true },
    fields: [
      { name: "name", label: "Name", kind: "text", required: true, help: "e.g. Cinema, Sports" },
      VISIBLE,
    ],
  },
  {
    key: "lists",
    table: "lists",
    title: "Favorites: lists",
    singular: "list",
    titleField: "title",
    subtitleFields: ["slug", "layout"],
    visibility: "visible",
    viewPath: "/beyond",
    defaults: {
      title: "",
      slug: "",
      group_id: null,
      layout: "poster",
      show_ranks: true,
      preview_count: 10,
      visible: true,
    },
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      {
        name: "slug",
        label: "Address",
        kind: "text",
        required: true,
        help: `${ADDRESS_HELP} The full list lives at /beyond/lists/<address>.`,
      },
      {
        name: "group_id",
        label: "Group",
        kind: "ref",
        ref: { table: "list_groups", label: "name" },
        required: true,
      },
      { name: "description", label: "Description", kind: "textarea" },
      {
        name: "layout",
        label: "Layout",
        kind: "select",
        options: [
          { value: "poster", label: "Poster (2:3)" },
          { value: "portrait", label: "Portrait (3:4)" },
          { value: "square", label: "Square" },
          { value: "logo", label: "Logo (round)" },
          { value: "text", label: "Text only" },
        ],
      },
      { name: "show_ranks", label: "Show rank numbers", kind: "switch" },
      {
        name: "preview_count",
        label: "Items shown on /beyond",
        kind: "number",
        required: true,
      },
      VISIBLE,
    ],
  },
  {
    key: "list-items",
    table: "list_items",
    title: "Favorites: items",
    singular: "item",
    titleField: "name",
    subtitleFields: ["subtitle"],
    visibility: "visible",
    parent: { field: "list_id", table: "lists", label: "title", noun: "list" },
    bulk: "name",
    flagMissing: "image_url",
    viewPath: "/beyond",
    defaults: { name: "", tags: [], visible: true },
    fields: [
      { name: "name", label: "Name", kind: "text", required: true },
      {
        name: "list_id",
        label: "List",
        kind: "ref",
        ref: { table: "lists", label: "title" },
        required: true,
      },
      {
        name: "image_url",
        label: "Image",
        kind: "image",
        webp: 800,
        help: "Shrunk to 800px and saved as WebP. The site crops it to the list's shape.",
      },
      {
        name: "image_focus",
        label: "Focal point",
        kind: "focal",
        of: "image_url",
        help: "Click the face or detail to keep in view when the picture is cropped to the list's shape.",
      },
      { name: "alt", label: "Alt text", kind: "text" },
      { name: "subtitle", label: "Subtitle", kind: "text", help: "e.g. year, team or role" },
      { name: "note", label: "Note", kind: "textarea", help: "Shown when the item is opened." },
      { name: "link", label: "Link", kind: "text" },
      { name: "tags", label: "Tags", kind: "tags" },
      VISIBLE,
    ],
  },
  {
    key: "posts",
    table: "posts",
    title: "Writing",
    singular: "post",
    titleField: "title",
    subtitleFields: ["published_at", "slug"],
    visibility: "status",
    preview: "post",
    viewPath: "/blog",
    defaults: { title: "", slug: "", status: "draft", tags: [] },
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      {
        name: "slug",
        label: "Address",
        kind: "text",
        required: true,
        help: `${ADDRESS_HELP} The post lives at /blog/<address>.`,
      },
      { name: "excerpt", label: "Excerpt", kind: "textarea" },
      {
        name: "status",
        label: "Status",
        kind: "select",
        options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
        ],
      },
      { name: "published_at", label: "Date", kind: "date", help: "Empty uses today." },
      { name: "cover_image_url", label: "Cover", kind: "image", webp: 2000 },
      { name: "cover_alt", label: "Cover alt text", kind: "text" },
      { name: "tags", label: "Tags", kind: "tags" },
      { name: "body", label: "Post", kind: "rich" },
    ],
  },
  {
    key: "social-links",
    table: "social_links",
    title: "Social links",
    singular: "link",
    titleField: "platform",
    subtitleFields: ["handle", "url"],
    visibility: "visible",
    viewPath: "/beyond",
    defaults: { platform: "", url: "", show_on_beyond: true, show_in_footer: false, visible: true },
    fields: [
      {
        name: "platform",
        label: "Platform",
        kind: "text",
        required: true,
        help: "e.g. Instagram, YouTube, X. The icon is picked from this name.",
      },
      { name: "handle", label: "Handle", kind: "text", help: "e.g. @rahul" },
      { name: "url", label: "Link", kind: "text", required: true },
      { name: "show_on_beyond", label: "Show on /beyond", kind: "switch" },
      { name: "show_in_footer", label: "Show in footer", kind: "switch" },
      VISIBLE,
    ],
  },
];

export const CARD_FIELDS: Field[] = [
  { name: "photo_url", label: "Photo", kind: "image", group: "Card" },
  {
    name: "intro",
    label: "One-line intro",
    kind: "textarea",
    help: "Empty uses your homepage headline. Name and role come from Site settings.",
  },
  { name: "show_email", label: "Email", kind: "switch", group: "Buttons shown" },
  { name: "show_linkedin", label: "LinkedIn", kind: "switch" },
  { name: "show_github", label: "GitHub", kind: "switch" },
  { name: "show_website", label: "Website", kind: "switch" },
  { name: "website_url", label: "Website address", kind: "text" },
  { name: "show_resume", label: "Résumé", kind: "switch" },
  { name: "show_phone", label: "Phone", kind: "switch", help: "Off keeps your number private." },
  { name: "phone", label: "Phone number", kind: "text", help: "With country code, e.g. +91…" },
];

export const SETTINGS_FIELDS: Field[] = [
  { name: "name", label: "Name", kind: "text", required: true, group: "Identity" },
  { name: "role_label", label: "Role label", kind: "text" },
  { name: "headline", label: "Headline", kind: "textarea" },
  { name: "intro", label: "Intro", kind: "textarea" },
  { name: "status_text", label: "Status text", kind: "text", group: "Status" },
  { name: "status_available", label: "Available (green dot)", kind: "switch" },
  { name: "location", label: "Location", kind: "text" },
  { name: "timezone", label: "Timezone", kind: "text" },
  { name: "email", label: "Email", kind: "text", group: "Links" },
  { name: "linkedin_url", label: "LinkedIn link", kind: "text" },
  { name: "github_url", label: "GitHub link", kind: "text" },
  { name: "resume_url", label: "Résumé", kind: "file" },
  { name: "cal_url", label: "Booking link", kind: "text", help: 'Shows "Book a call" when set.' },
  { name: "accent_color", label: "Accent color", kind: "color", required: true, group: "Look" },
  {
    name: "effect_spotlight",
    label: "Cursor glow on cards",
    kind: "switch",
    group: "Effects",
    help: "Never shown on touch devices or with reduced motion.",
  },
  { name: "effect_decode", label: "Headline reveal (once per visit)", kind: "switch" },
  { name: "seo_title", label: "Search title", kind: "text", group: "Search and sharing" },
  { name: "seo_description", label: "Search description", kind: "textarea" },
  { name: "og_image_url", label: "Share image", kind: "image" },
];

export const TILE_FIELDS: Field[] = [
  {
    name: "type",
    label: "Type",
    kind: "select",
    options: opts(["intro", "status", "now", "metrics", "paper", "stack", "currently", "custom"]),
  },
  { name: "title", label: "Label", kind: "text" },
  {
    name: "link",
    label: "Links to",
    kind: "select",
    json: "content",
    options: [
      { value: "", label: "No link" },
      ...opts(["work", "research", "experience", "contact", "beyond"]),
    ],
    help: "The intro tile keeps its own buttons.",
  },
  { name: "body", label: "Text", kind: "textarea", json: "content", help: "Used by custom tiles." },
  { name: "visible", label: "Visible on site", kind: "switch" },
];

export function sectionByKey(key: string): Section | undefined {
  return [...SECTIONS, ...BEYOND_SECTIONS].find((s) => s.key === key);
}

function asRecord(v: unknown): Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v) ? { ...v } : {};
}

export function getValue(row: Record<string, unknown>, f: Field): unknown {
  return f.json ? asRecord(row[f.json])[f.name] : row[f.name];
}

export function setValue(
  row: Record<string, unknown>,
  f: Field,
  value: unknown,
): Record<string, unknown> {
  if (!f.json) return { ...row, [f.name]: value };
  return { ...row, [f.json]: { ...asRecord(row[f.json]), [f.name]: value } };
}

/** Names of required fields left empty. */
export function missingRequired(row: Record<string, unknown>, fields: Field[]): string[] {
  return fields
    .filter((f) => {
      if (!f.required) return false;
      const v = getValue(row, f);
      return v === null || v === undefined || (typeof v === "string" && !v.trim());
    })
    .map((f) => f.label);
}

/** Optional text left blank is stored as empty (null), never as "". */
export function cleanRow(row: Record<string, unknown>, fields: Field[]): Record<string, unknown> {
  let out = { ...row };
  for (const f of fields) {
    const v = getValue(out, f);
    if (typeof v === "string") {
      const trimmed = f.kind === "rich" || f.kind === "mono" ? v : v.trim();
      out = setValue(out, f, trimmed === "" && !f.required ? null : trimmed);
    }
  }
  delete out["created_at"];
  delete out["updated_at"];
  return out;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** New positions after moving one item; only rows whose position changed are returned. */
export function reorder<T extends { id: string }>(
  rows: T[],
  from: number,
  to: number,
): { rows: T[]; changes: { id: string; sort_order: number }[] } {
  const next = [...rows];
  const [moved] = next.splice(from, 1);
  if (!moved) return { rows, changes: [] };
  next.splice(to, 0, moved);
  const changes = next
    .map((r, i) => ({ id: r.id, sort_order: i }))
    .filter((c, i) => rows[i]?.id !== c.id);
  return { rows: next, changes };
}

/**
 * One new row per pasted line. Blank lines, repeats and names the list already has are
 * skipped; new rows continue after the last position, so their order is their rank.
 */
export function bulkRows(
  text: string,
  column: string,
  base: Record<string, unknown>,
  existing: string[],
): Record<string, unknown>[] {
  const seen = new Set(existing.map((n) => n.trim().toLowerCase()));
  const rows: Record<string, unknown>[] = [];
  for (const line of text.split(/\r?\n/)) {
    const name = line.trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    rows.push({ ...base, [column]: name, sort_order: existing.length + rows.length });
  }
  return rows;
}

function fail(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export const rowsQuery = (table: string, order = "sort_order") =>
  queryOptions({
    queryKey: ["admin", table],
    queryFn: async (): Promise<Row[]> => {
      const { data, error } = await adminDb.from(table).select("*").order(order).order("id");
      fail(error);
      return data ?? [];
    },
  });

export const exploreQuery = rowsQuery("explore_tiles");
export const nextQuery = rowsQuery("next_links", "page");
export const dockQuery = rowsQuery("site_settings", "created_at");

export async function saveRow(
  table: string,
  id: string | null,
  values: Record<string, unknown>,
): Promise<void> {
  const { id: _omit, ...rest } = values;
  const res = id
    ? await adminDb.from(table).update(rest).eq("id", id).select("id")
    : await adminDb.from(table).insert(rest).select("id");
  fail(res.error);
  // Row-level security hides rows instead of raising, so no row back means it was refused.
  if (!res.data?.length) throw new Error("Not allowed, or the row no longer exists.");
}

export async function insertRows(table: string, rows: Record<string, unknown>[]): Promise<void> {
  if (!rows.length) return;
  const { data, error } = await adminDb.from(table).insert(rows).select("id");
  fail(error);
  if (!data?.length) throw new Error("Not allowed.");
}

export async function deleteRow(table: string, id: string): Promise<void> {
  const { data, error } = await adminDb.from(table).delete().eq("id", id).select("id");
  fail(error);
  if (!data?.length) throw new Error("Not allowed, or the row no longer exists.");
}

export async function saveOrder(
  table: string,
  changes: { id: string; sort_order: number }[],
): Promise<void> {
  const results = await Promise.all(
    changes.map((c) => adminDb.from(table).update({ sort_order: c.sort_order }).eq("id", c.id)),
  );
  for (const r of results) fail(r.error);
}

const MEDIA = "media";

export async function uploadMedia(original: File, webp?: number): Promise<string> {
  const file = webp ? await toWebp(original, webp) : original;
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const path = `${crypto.randomUUID().slice(0, 8)}-${safe}`;
  const { error } = await supabase.storage.from(MEDIA).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
  });
  fail(error);
  return mediaUrl(path);
}

export function mediaUrl(path: string): string {
  return supabase.storage.from(MEDIA).getPublicUrl(path).data.publicUrl;
}

export type MediaFile = { name: string; size: number; type: string; created_at: string };

export const mediaQuery = queryOptions({
  queryKey: ["admin", "media"],
  queryFn: async (): Promise<MediaFile[]> => {
    const { data, error } = await supabase.storage
      .from(MEDIA)
      .list("", { limit: 500, sortBy: { column: "created_at", order: "desc" } });
    fail(error);
    return (data ?? [])
      .filter((f) => f.id)
      .map((f) => ({
        name: f.name,
        size: Number(f.metadata?.["size"] ?? 0),
        type: String(f.metadata?.["mimetype"] ?? ""),
        created_at: f.created_at ?? "",
      }));
  },
});

export async function deleteMedia(name: string): Promise<void> {
  const { data, error } = await supabase.storage.from(MEDIA).remove([name]);
  fail(error);
  if (!data?.length) throw new Error("Not allowed, or the file no longer exists.");
}

export type HistoryEntry = {
  id: string;
  table_name: string;
  row_id: string;
  operation: string;
  old_row: Record<string, unknown>;
  changed_at: string;
};

export const historyQuery = (table?: string, rowId?: string) =>
  queryOptions({
    queryKey: ["admin", "content_history", table ?? "all", rowId ?? "all"],
    queryFn: async (): Promise<HistoryEntry[]> => {
      let q = adminDb
        .from("content_history")
        .select("id,table_name,row_id,operation,old_row,changed_at")
        .order("changed_at", { ascending: false })
        .limit(200);
      if (table) q = q.eq("table_name", table);
      if (rowId) q = q.eq("row_id", rowId);
      const { data, error } = await q;
      fail(error);
      return data ?? [];
    },
  });

/** Puts a stored earlier version back, re-creating the row when it was deleted. */
export async function restoreEntry(entry: HistoryEntry): Promise<void> {
  const { data, error } = await adminDb.from(entry.table_name).upsert(entry.old_row).select("id");
  fail(error);
  if (!data?.length) throw new Error("Not allowed.");
}

export const TABLE_LABELS: Record<string, string> = {
  site_settings: "Site settings",
  content_blocks: "Texts",
  bento_tiles: "Homepage tiles",
  explore_tiles: "Explore tiles",
  next_links: "Where next? links",
  currently_items: "Currently",
  changelog_entries: "Changelog",
  uses_categories: "Uses categories",
  uses_items: "Uses tools",
  card_settings: "Card",
  beyond_sections: "Beyond sections",
  quotes: "Quotes",
  designs: "Designs",
  list_groups: "Favorites groups",
  lists: "Favorites lists",
  list_items: "Favorites items",
  posts: "Writing",
  social_links: "Social links",
  metrics: "Metrics",
  projects: "Projects",
  publications: "Research",
  experience: "Experience",
  skills: "Skills",
  achievements: "Achievements",
  services: "Services",
  testimonials: "Testimonials",
};

/** A short human name for a row, whatever table it comes from. */
export function rowName(row: Record<string, unknown>): string {
  for (const k of ["title", "name", "label", "platform", "text", "key", "role", "type"]) {
    const v = row[k];
    if (typeof v === "string" && v.trim()) return v;
  }
  return "Untitled";
}

export type AdminStep = "in" | "enroll" | "verify" | "denied" | "signed-out";

/** Where a visitor stands: signed out, not an admin, needs 2FA setup, needs a code, or in. */
export async function adminStep(): Promise<AdminStep> {
  const { data: session } = await supabase.auth.getSession();
  if (!session.session) return "signed-out";
  const { data: row } = await supabase.from("admin_users").select("user_id").maybeSingle();
  if (!row) return "denied";
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2") {
    const { data: ok } = await supabase.rpc("is_admin");
    return ok === true ? "in" : "denied";
  }
  const { data: factors } = await supabase.auth.mfa.listFactors();
  return factors?.totp.length ? "verify" : "enroll";
}
