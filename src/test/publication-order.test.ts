import { describe, expect, it } from "vitest";

import { orderPublications } from "@/lib/publication-order";

describe("publication display order", () => {
  it("places saved order before year so the climate-smart housing paper stays first", () => {
    const clauses: { column: string; ascending: boolean }[] = [];
    const query = {
      order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }) {
        clauses.push({ column, ascending: options?.ascending ?? true });
        return this;
      },
    };
    expect(orderPublications(query)).toBe(query);
    expect(clauses).toEqual([
      { column: "sort_order", ascending: true },
      { column: "year", ascending: false },
    ]);
  });
});
