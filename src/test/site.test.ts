import { describe, expect, it } from "vitest";

import { filterByTag, formatCitation, sortTimeline, toBibtex } from "@/lib/site";
import type { Experience, Project, Publication } from "@/lib/site.types";

const paper: Publication = {
  id: "p1",
  title: "HealthATM: Lightweight and Explainable AI for Lung Nodule Screening",
  authors: "A. One, B. Two",
  venue: "IEEE GCON 2026",
  year: 2026,
  pub_status: "accepted",
  url: null,
  pdf_url: null,
  abstract: null,
  bibtex: null,
  related_project_id: null,
};

describe("publications", () => {
  it("builds a citation from authors, title, venue and year", () => {
    expect(formatCitation(paper)).toBe(
      "A. One, B. Two. HealthATM: Lightweight and Explainable AI for Lung Nodule Screening. IEEE GCON 2026, 2026.",
    );
  });

  it("leaves authors out of the citation when none are stored", () => {
    expect(formatCitation({ ...paper, authors: null })).toMatch(/^HealthATM/);
  });

  it("copies the stored BibTeX as is, and generates one otherwise", () => {
    expect(toBibtex({ ...paper, bibtex: " @article{x} " })).toBe("@article{x}");
    const generated = toBibtex(paper);
    expect(generated).toContain("@inproceedings{healthatm2026,");
    expect(generated).toContain("booktitle = {IEEE GCON 2026}");
    expect(generated).toContain("author = {A. One and B. Two}");
  });
});

describe("work filter", () => {
  const projects = [
    { id: "a", tags: ["FastAPI", "RAG"] },
    { id: "b", tags: ["XGBoost"] },
  ] as Project[];

  it("shows every project without a tag and only matching ones with a tag", () => {
    expect(filterByTag(projects, undefined)).toHaveLength(2);
    expect(filterByTag(projects, "RAG").map((p) => p.id)).toEqual(["a"]);
  });
});

describe("experience timeline", () => {
  it("puts the current role first, then newest start date first", () => {
    const items = [
      { id: "old", is_current: false, start_date: "2022-01-01" },
      { id: "now", is_current: true, start_date: "2024-01-01" },
      { id: "mid", is_current: false, start_date: "2025-01-01" },
    ] as Experience[];
    expect(sortTimeline(items).map((e) => e.id)).toEqual(["now", "mid", "old"]);
  });
});
