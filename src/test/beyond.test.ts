import { describe, expect, it } from "vitest";

import { bulkRows } from "@/lib/admin";
import {
  adjacentPosts,
  beyondLayout,
  designCategories,
  groupLists,
  readingMinutes,
  searchItems,
  socialIcon,
  stepIndex,
  type BeyondData,
  type Design,
  type ListItem,
} from "@/lib/beyond";
import { fitSize } from "@/lib/image";

const item = (id: string, name: string, extra: Partial<ListItem> = {}) => ({
  id,
  name,
  image_url: null,
  image_focus: null,
  alt: null,
  subtitle: null,
  note: null,
  link: null,
  tags: [],
  ...extra,
});

const empty: BeyondData = {
  sections: [
    { key: "quote", title: "Quote", item_count: null },
    { key: "designs", title: "Designs", item_count: 6 },
    { key: "favorites", title: "Favorites", item_count: null },
    { key: "writing", title: "Writing", item_count: 3 },
    { key: "elsewhere", title: "Find me elsewhere", item_count: null },
  ],
  quote: { text: "Trust your wings, not the branch.", author: null },
  designs: [],
  designsTotal: 0,
  groups: [],
  posts: [],
  postsTotal: 0,
  social: [],
};

describe("beyond page empty states", () => {
  it("shows only the quote when every other section is empty", () => {
    expect(beyondLayout(empty)).toEqual({ sections: [], onlyQuote: true });
  });

  it("draws only sections that have content, in the saved order", () => {
    const data: BeyondData = {
      ...empty,
      social: [{ id: "s", platform: "GitHub", handle: null, url: "https://github.com/x" }],
    };
    const layout = beyondLayout(data);
    expect(layout.onlyQuote).toBe(false);
    expect(layout.sections.map((s) => s.key)).toEqual(["quote", "elsewhere"]);
  });

  it("leaves out a section Rahul has hidden even when it has content", () => {
    const data: BeyondData = {
      ...empty,
      sections: empty.sections.filter((s) => s.key !== "elsewhere"),
      social: [{ id: "s", platform: "GitHub", handle: null, url: "https://github.com/x" }],
    };
    expect(beyondLayout(data).onlyQuote).toBe(true);
  });

  it("hides a list with no items and a group with no lists", () => {
    const base = {
      description: null,
      layout: "poster" as const,
      show_ranks: true,
    };
    const groups = groupLists(
      [
        { id: "cinema", name: "Cinema" },
        { id: "sports", name: "Sports" },
      ],
      [
        { ...base, id: "films", group_id: "cinema", slug: "films", title: "Films" },
        { ...base, id: "series", group_id: "cinema", slug: "series", title: "Series" },
        { ...base, id: "clubs", group_id: "sports", slug: "clubs", title: "Clubs" },
      ],
      { films: { total: 12, items: [item("a", "Interstellar"), item("b", "Inception")] } },
    );
    expect(groups.map((g) => g.name)).toEqual(["Cinema"]);
    expect(groups[0]?.lists.map((l) => l.title)).toEqual(["Films"]);
    expect(groups[0]?.lists[0]?.total).toBe(12);
    expect(groups[0]?.lists[0]?.items.map((i) => i.rank)).toEqual([1, 2]);
  });
});

describe("lists, designs and writing", () => {
  const items: ListItem[] = [
    { ...item("a", "Virat Kohli", { subtitle: "India", tags: ["batter"] }), rank: 1 },
    { ...item("b", "Jasprit Bumrah", { subtitle: "India", tags: ["bowler"] }), rank: 2 },
  ];

  it("searches name, subtitle and tags, keeping each item's rank", () => {
    expect(searchItems(items, "bowl").map((i) => i.rank)).toEqual([2]);
    expect(searchItems(items, " INDIA ")).toHaveLength(2);
    expect(searchItems(items, "")).toHaveLength(2);
    expect(searchItems(items, "football")).toEqual([]);
  });

  it("lists each design category once, skipping designs without one", () => {
    const d = (category: string | null): Design => ({
      id: String(category),
      title: "x",
      image_url: "https://x/y.webp",
      image_focus: null,
      alt: null,
      category,
      year: null,
      tools: [],
      story: null,
    });
    expect(designCategories([d("Posters"), d(null), d("Logos"), d("Posters")])).toEqual([
      "Posters",
      "Logos",
    ]);
  });

  it("wraps the lightbox at both ends", () => {
    expect(stepIndex(0, -1, 5)).toBe(4);
    expect(stepIndex(4, 1, 5)).toBe(0);
    expect(stepIndex(2, 1, 5)).toBe(3);
  });

  it("estimates reading time at 200 words a minute, never under one", () => {
    expect(readingMinutes(null)).toBe(1);
    expect(readingMinutes(Array(200).fill("word").join(" "))).toBe(1);
    expect(readingMinutes(Array(401).fill("word").join(" "))).toBe(3);
  });

  it("finds the newer and older post around the current one", () => {
    const posts = [{ slug: "c" }, { slug: "b" }, { slug: "a" }];
    expect(adjacentPosts(posts, "b")).toEqual({ newer: { slug: "c" }, older: { slug: "a" } });
    expect(adjacentPosts(posts, "c")).toEqual({ newer: null, older: { slug: "b" } });
    expect(adjacentPosts(posts, "zzz")).toEqual({ newer: null, older: null });
  });

  it("picks a social icon from the platform name or the link", () => {
    expect(socialIcon("GitHub", "https://github.com/x")).toBe("github");
    expect(socialIcon("X", "https://x.com/rahul")).toBe("x");
    expect(socialIcon("Photos", "https://instagram.com/rahul")).toBe("instagram");
    expect(socialIcon("Write to me", "mailto:a@b.co")).toBe("mail");
    expect(socialIcon("Letterboxd", "https://letterboxd.com/rahul")).toBe("link");
  });
});

describe("admin extras", () => {
  it("turns pasted lines into ranked rows, skipping blanks, repeats and existing names", () => {
    const rows = bulkRows(
      "Interstellar\n\n  Inception \ninterstellar\nTenet\r\nDune",
      "name",
      { list_id: "films", visible: true },
      ["Dune", "Oppenheimer"],
    );
    expect(rows).toEqual([
      { list_id: "films", visible: true, name: "Interstellar", sort_order: 2 },
      { list_id: "films", visible: true, name: "Inception", sort_order: 3 },
      { list_id: "films", visible: true, name: "Tenet", sort_order: 4 },
    ]);
  });

  it("shrinks uploads to the longest side without enlarging small images", () => {
    expect(fitSize(4000, 2000, 2000)).toEqual({ width: 2000, height: 1000 });
    expect(fitSize(1200, 1600, 800)).toEqual({ width: 600, height: 800 });
    expect(fitSize(400, 300, 800)).toEqual({ width: 400, height: 300 });
  });
});
