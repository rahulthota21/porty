// Pure helpers for the changelog, the business card and the headline effect.
import type { Card, ChangelogEntry } from "./site.types";

/** Release notes grouped by day, newest day first; entries keep their saved order. */
export function groupChangelog(
  entries: ChangelogEntry[],
): { date: string; entries: ChangelogEntry[] }[] {
  const groups = new Map<string, ChangelogEntry[]>();
  for (const e of entries) groups.set(e.entry_date, [...(groups.get(e.entry_date) ?? []), e]);
  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([date, list]) => ({ date, entries: list }));
}

export function formatDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

export type CardButton = {
  kind: "email" | "phone" | "linkedin" | "github" | "website" | "resume";
  href: string;
};

/** The card's buttons, in display order; a field that is off or empty gives no button. */
export function cardButtons(card: Card): CardButton[] {
  const all: (CardButton | null)[] = [
    card.email ? { kind: "email", href: `mailto:${card.email}` } : null,
    card.phone ? { kind: "phone", href: `tel:${card.phone.replace(/[^\d+]/g, "")}` } : null,
    card.linkedin_url ? { kind: "linkedin", href: card.linkedin_url } : null,
    card.github_url ? { kind: "github", href: card.github_url } : null,
    card.website_url ? { kind: "website", href: card.website_url } : null,
    card.resume_url ? { kind: "resume", href: card.resume_url } : null,
  ];
  return all.filter((b) => b !== null);
}

const esc = (v: string) =>
  v.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

/** A vCard 3.0 contact file holding only what the card shows. */
export function vcard(name: string, role: string | null, card: Card): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:;${esc(name)};;;`,
    `FN:${esc(name)}`,
    role ? `TITLE:${esc(role)}` : null,
    card.email ? `EMAIL;TYPE=INTERNET:${esc(card.email)}` : null,
    card.phone ? `TEL;TYPE=CELL:${esc(card.phone)}` : null,
    card.website_url ? `URL:${esc(card.website_url)}` : null,
    card.linkedin_url ? `X-SOCIALPROFILE;TYPE=linkedin:${esc(card.linkedin_url)}` : null,
    card.github_url ? `X-SOCIALPROFILE;TYPE=github:${esc(card.github_url)}` : null,
    card.intro ? `NOTE:${esc(card.intro)}` : null,
    "END:VCARD",
  ];
  return lines.filter((l) => l !== null).join("\r\n") + "\r\n";
}

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&/<>";
const WINDOW = 6;

/**
 * One frame of the headline reveal: the part already readable, a short run of scrambled
 * characters, and the rest still to come. Spaces are never scrambled.
 */
export function decodeFrame(
  text: string,
  progress: number,
  random: () => number,
): { done: string; noise: string; rest: string } {
  const p = Math.min(Math.max(progress, 0), 1);
  const cut = Math.floor(text.length * p);
  const end = p >= 1 ? cut : Math.min(text.length, cut + WINDOW);
  const noise = [...text.slice(cut, end)]
    .map((ch) => (/\s/.test(ch) ? ch : (GLYPHS[Math.floor(random() * GLYPHS.length)] ?? ch)))
    .join("");
  return { done: text.slice(0, cut), noise, rest: text.slice(end) };
}
