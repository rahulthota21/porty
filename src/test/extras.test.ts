import { describe, expect, it } from "vitest";

import { cardButtons, decodeFrame, groupChangelog, vcard } from "@/lib/extras";
import { mapCard, mapProject } from "@/lib/site.map";
import type { ChangelogEntry } from "@/lib/site.types";

const row = {
  photo_url: null,
  intro: "Backend and AI",
  phone: "+91 90000 00000",
  website_url: "https://rahulthota.dev",
  show_email: true,
  show_phone: false,
  show_linkedin: true,
  show_github: false,
  show_website: true,
  show_resume: false,
};
const links = {
  email: "me@example.com",
  linkedin_url: "https://linkedin.com/in/x",
  github_url: "https://github.com/x",
  resume_url: null,
};

describe("business card", () => {
  it("keeps the phone number private unless it is switched on", () => {
    expect(mapCard(row, links).phone).toBeNull();
    expect(mapCard({ ...row, show_phone: true }, links).phone).toBe("+91 90000 00000");
  });

  it("shows only the buttons that are enabled and have a value", () => {
    const card = mapCard(row, links);
    expect(cardButtons(card).map((b) => b.kind)).toEqual(["email", "linkedin", "website"]);
    expect(vcard("Thota Rahul", "Engineer", card)).not.toContain("TEL");
  });

  it("builds a contact file with name, role and the shown fields", () => {
    const v = vcard("Thota Rahul", "Engineer; AI", mapCard({ ...row, show_phone: true }, links));
    expect(v.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n")).toBe(true);
    expect(v).toContain("FN:Thota Rahul\r\n");
    expect(v).toContain("TITLE:Engineer\\; AI\r\n");
    expect(v).toContain("TEL;TYPE=CELL:+91 90000 00000\r\n");
    expect(v.endsWith("END:VCARD\r\n")).toBe(true);
  });
});

describe("changelog", () => {
  it("groups entries by date, newest date first", () => {
    const e = (id: string, entry_date: string): ChangelogEntry => ({
      id,
      entry_date,
      version: null,
      title: id,
      type: "new",
      description: null,
    });
    const groups = groupChangelog([
      e("a", "2026-12-01"),
      e("b", "2026-12-18"),
      e("c", "2026-12-01"),
    ]);
    expect(groups.map((g) => g.date)).toEqual(["2026-12-18", "2026-12-01"]);
    expect(groups[1]?.entries.map((x) => x.id)).toEqual(["a", "c"]);
  });
});

describe("headline reveal", () => {
  it("reveals from the left, keeps spaces and ends on the real text", () => {
    const text = "I build systems";
    const mid = decodeFrame(text, 0.5, () => 0);
    expect(mid.done).toBe(text.slice(0, 7));
    expect(mid.noise).toHaveLength(6);
    expect(mid.noise[0]).toBe(" ");
    expect(mid.done.length + mid.noise.length + mid.rest.length).toBe(text.length);
    expect(decodeFrame(text, 1, () => 0)).toEqual({ done: text, noise: "", rest: "" });
  });
});

describe("case study extras", () => {
  it("keeps named components and decisions and drops blank rows", () => {
    const row = {
      case_study: {
        components: [
          { name: "API gateway", role: "Routes requests", tech: "" },
          { name: " ", role: "x", tech: null },
        ],
        decisions: [
          {
            question: "Queue or cron?",
            decision: "Queue",
            alternatives: null,
            reasoning: "",
            tradeoff: "More parts",
          },
          { question: "", decision: "x" },
        ],
      },
      tags: [],
    } as unknown as Parameters<typeof mapProject>[0];
    const cs = mapProject(row).case_study;
    expect(cs.components).toEqual([{ name: "API gateway", role: "Routes requests", tech: null }]);
    expect(cs.decisions).toHaveLength(1);
    expect(cs.decisions[0]).toMatchObject({
      question: "Queue or cron?",
      reasoning: null,
      tradeoff: "More parts",
    });
  });
});
