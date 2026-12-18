import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";

import { SITE_URL } from "@/lib/site";
import {
  isSitemapRouteIncluded,
  sitemapPathForLocation,
  sitemapStaticPaths,
  sitemapXML,
  type SitemapEntry,
} from "@/lib/sitemap";

type Db = ReturnType<typeof import("@/lib/site.server").publicClient>;

// Pages with one address per row: the route and the query for the rows the public can open.
const DYNAMIC = [
  {
    route: "/work/$slug",
    slugs: (db: Db, from: number, to: number) =>
      db.from("projects").select("slug").eq("status", "published").order("id").range(from, to),
  },
  {
    route: "/blog/$slug",
    slugs: (db: Db, from: number, to: number) =>
      db.from("posts").select("slug").eq("status", "published").order("id").range(from, to),
  },
  {
    route: "/beyond/lists/$slug",
    slugs: (db: Db, from: number, to: number) =>
      db.from("lists").select("slug").eq("visible", true).order("id").range(from, to),
  },
] as const;

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        // Read as an anonymous visitor, so only what the public can open is listed.
        const { publicClient } = await import("@/lib/site.server");
        const db = publicClient();

        for (const page of DYNAMIC) {
          if (!isSitemapRouteIncluded(router.routesById[page.route])) continue;
          const pageSize = 1000;
          for (let offset = 0; ;) {
            const { data, error } = await page.slugs(db, offset, offset + pageSize - 1);
            if (error) throw error;
            if (data.length === 0) break;
            for (const row of data) {
              const location = router.buildLocation({
                to: page.route,
                params: { slug: row.slug },
                search: () => ({}),
                hash: "",
              });
              const path = sitemapPathForLocation(router, location, page.route);
              if (path) entries.push({ path });
            }
            offset += data.length;
          }
        }

        return new Response(sitemapXML(SITE_URL, entries), {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
