import { describe, expect, it } from "vitest";

import {
  cleanRow,
  getValue,
  missingRequired,
  reorder,
  setValue,
  slugify,
  type Field,
} from "@/lib/admin";
import { parseRich, richToPlain, safeHref, textToDoc } from "@/lib/rich";

describe("rich text", () => {
  it("allows only web and email links", () => {
    expect(safeHref("https://example.com")).toBe("https://example.com");
    expect(safeHref("mailto:a@b.co")).toBe("mailto:a@b.co");
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("data:text/html,x")).toBeNull();
  });

  it("treats plain text as plain text and documents as documents", () => {
    expect(parseRich("Just a sentence.")).toBeNull();
    expect(parseRich('{"not":"a doc"}')).toBeNull();
    const stored = JSON.stringify(textToDoc("First.\n\nSecond."));
    expect(parseRich(stored)?.content).toHaveLength(2);
    expect(richToPlain(stored)).toBe("First.\n\nSecond.");
    expect(richToPlain("Plain")).toBe("Plain");
  });
});

describe("admin forms", () => {
  const fields: Field[] = [
    { name: "title", label: "Title", kind: "text", required: true },
    { name: "summary", label: "Summary", kind: "textarea" },
    { name: "problem", label: "Problem", kind: "rich", json: "case_study" },
  ];

  it("reads and writes fields that live inside a JSON column", () => {
    const row = setValue({ case_study: { approach: "A" } }, fields[2]!, "P");
    expect(row["case_study"]).toEqual({ approach: "A", problem: "P" });
    expect(getValue(row, fields[2]!)).toBe("P");
  });

  it("reports required fields left empty", () => {
    expect(missingRequired({ title: "  " }, fields)).toEqual(["Title"]);
    expect(missingRequired({ title: "x" }, fields)).toEqual([]);
  });

  it("stores blank optional text as empty and drops timestamps", () => {
    const out = cleanRow({ title: " T ", summary: "  ", updated_at: "x", created_at: "y" }, fields);
    expect(out).toEqual({ title: "T", summary: null });
  });

  it("makes addresses from titles", () => {
    expect(slugify("Mock'n-Hire: v2!")).toBe("mock-n-hire-v2");
  });

  it("reorders and returns only the rows whose position changed", () => {
    const rows = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
    const { rows: next, changes } = reorder(rows, 2, 0);
    expect(next.map((r) => r.id)).toEqual(["c", "a", "b", "d"]);
    expect(changes).toEqual([
      { id: "c", sort_order: 0 },
      { id: "a", sort_order: 1 },
      { id: "b", sort_order: 2 },
    ]);
  });
});
