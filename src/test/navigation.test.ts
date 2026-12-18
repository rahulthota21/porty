import { describe, expect, it } from "vitest";
import {
  dockVisible,
  nextDestinations,
  pageKey,
  previewText,
  sectionTarget,
  type NextLinks,
} from "@/lib/navigation";
import type { SiteData, Project } from "@/lib/site.types";

const project = (slug: string): Project => ({
  id: slug,
  slug,
  title: slug,
  summary: null,
  cover_image_url: null,
  key_metric: null,
  key_metric_label: null,
  accent_color: null,
  tags: [],
  role: null,
  period: null,
  github_url: null,
  live_url: null,
  featured: false,
  seo_title: null,
  seo_description: null,
  case_study: {
    problem: null,
    approach: null,
    architecture_image_url: null,
    architecture_caption: null,
    results: [],
    components: [],
    decisions: [],
    learnings: null,
  },
});
const site: SiteData = {
  content: {},
  tiles: [],
  currently: [],
  changelog: [],
  uses: [],
  card: {
    photo_url: null,
    intro: null,
    email: null,
    phone: null,
    linkedin_url: null,
    github_url: null,
    website_url: null,
    resume_url: null,
  },
  metrics: [],
  skills: [],
  services: [],
  testimonials: [],
  beyond: { quote: "Trust your wings, not the branch.", designs: 2, posts: 0 },
  social: [],
  explore: [],
  nextLinks: [],
  settings: {
    name: "Rahul",
    headline: null,
    intro: null,
    role_label: null,
    status_text: "Open to projects",
    status_available: true,
    location: null,
    timezone: null,
    email: null,
    linkedin_url: null,
    github_url: null,
    github_username: null,
    resume_url: null,
    cal_url: null,
    accent_color: "#0F766E",
    seo_title: null,
    seo_description: null,
    og_image_url: null,
    dock_enabled: true,
    effect_spotlight: false,
    effect_decode: false,
  },
  projects: [project("HealthATM"), project("Housing")],
  publications: ["published", "under_review"].map((pub_status, i) => ({
    id: String(i),
    title: "Paper",
    authors: null,
    venue: null,
    year: null,
    pub_status: pub_status as "published" | "under_review",
    url: null,
    pdf_url: null,
    abstract: null,
    bibtex: null,
    related_project_id: null,
  })),
  experience: [
    {
      id: "1",
      company: "CAK Consultancy",
      role: "Engineer",
      start_date: null,
      end_date: null,
      is_current: true,
      location: null,
      bullets: [],
      logo_url: null,
      kind: "work",
    },
  ],
};
const config: NextLinks = {
  id: "1",
  page: "project",
  first_target: "next_project",
  second_target: "contact",
};

describe("section navigation", () => {
  it("renders Explore previews from the current public bundle", () => {
    expect(previewText("{projects} projects · latest: {latest_project}", site)).toBe(
      "2 projects · latest: HealthATM",
    );
    expect(previewText("{papers} papers · {published} published", site)).toBe(
      "2 papers · 1 published",
    );
    expect(previewText("Now at {company}", site)).toBe("Now at CAK Consultancy");
    expect(previewText("{status}", site)).toBe("Open to projects");
    expect(previewText("{email}", site)).toBe("");
    expect(previewText("{quote}", site)).toBe("Trust your wings, not the branch.");
    expect(previewText("{designs} designs", site)).toBe("2 designs");
  });
  it("recognises only public pages and safe section targets", () => {
    expect(pageKey("/")).toBe("home");
    expect(pageKey("/work/housing")).toBe("project");
    expect(pageKey("/research/")).toBe("research");
    expect(pageKey("/beyond")).toBe("beyond");
    expect(pageKey("/beyond/lists/top-films")).toBe("beyond");
    expect(pageKey("/blog/hello")).toBe("beyond");
    expect(pageKey("/blogging")).toBeNull();
    expect(pageKey("/jackal/tiles")).toBeNull();
    expect(pageKey("/admin")).toBeNull();
    expect(sectionTarget("javascript:alert(1)")).toBeNull();
    expect(sectionTarget("contact")).toBe("contact");
  });
  it("shows the dock only when enabled, past the original header and not at the footer", () => {
    expect(dockVisible(true, true, false)).toBe(true);
    expect(dockVisible(true, false, false)).toBe(false);
    expect(dockVisible(true, true, true)).toBe(false);
    expect(dockVisible(false, true, false)).toBe(false);
  });
  it("takes case-study readers to the next published project and Contact, wrapping at the end", () => {
    expect(nextDestinations(config, site.projects, "HealthATM")).toEqual([
      { target: "next_project", project: site.projects[1] },
      { target: "contact" },
    ]);
    expect(nextDestinations(config, site.projects, "Housing")[0]).toEqual({
      target: "next_project",
      project: site.projects[0],
    });
    expect(nextDestinations(config, [project("only")], "only")).toEqual([
      { target: "work" },
      { target: "contact" },
    ]);
  });
  it("omits current-section, disabled and duplicate links", () => {
    expect(
      nextDestinations(
        { ...config, page: "work", first_target: "work", second_target: "contact" },
        [],
      ),
    ).toEqual([{ target: "contact" }]);
    expect(
      nextDestinations({ ...config, first_target: "none", second_target: "none" }, []),
    ).toEqual([]);
    expect(
      nextDestinations({ ...config, first_target: "contact", second_target: "contact" }, []),
    ).toEqual([{ target: "contact" }]);
  });
});
