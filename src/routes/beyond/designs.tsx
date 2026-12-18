import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";

import { DesignWall } from "@/components/site/design-wall";
import { chipClass } from "@/components/site/chips";
import { PageHeader } from "@/components/site/page-header";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { designCategories } from "@/lib/beyond";
import { designsQuery } from "@/lib/beyond.queries";
import { canonical, pageMeta, pageTitle, siteQuery, t } from "@/lib/site";

export const Route = createFileRoute("/beyond/designs")({
  staticData: { sitemap: true },
  validateSearch: z.object({ cat: z.string().optional() }),
  loader: async ({ context }) => {
    const [site] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(designsQuery),
    ]);
    return site;
  },
  head: ({ loaderData }) => ({
    meta: pageMeta(
      pageTitle(loaderData, "designs.page_title"),
      loaderData ? t(loaderData.content, "designs.page_intro") : "",
      "/beyond/designs",
    ),
    links: canonical("/beyond/designs"),
  }),
  component: DesignsPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const backLink =
  "group mt-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground";

function DesignsPage() {
  const { content } = useSite();
  const { data: designs } = useSuspenseQuery(designsQuery);
  const { cat } = Route.useSearch();
  const cats = designCategories(designs);
  const active = cat && cats.includes(cat) ? cat : undefined;
  const shown = active ? designs.filter((d) => d.category === active) : designs;

  return (
    <>
      <PageHeader title={t(content, "designs.page_title")} intro={t(content, "designs.page_intro")}>
        <Link to="/beyond" className={backLink}>
          <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1 motion-reduce:transform-none" />
          {t(content, "beyond.back")}
        </Link>
      </PageHeader>
      {designs.length === 0 ? (
        <p className="tile p-10 text-center text-muted-foreground">
          {t(content, "common.coming_soon")}
        </p>
      ) : (
        <>
          {cats.length > 1 && (
            <nav
              aria-label={t(content, "designs.filter_label")}
              className="flex flex-wrap gap-1.5 pb-10"
            >
              <Link
                to="/beyond/designs"
                search={{}}
                resetScroll={false}
                className={chipClass(!active)}
              >
                {t(content, "designs.filter_all")}
              </Link>
              {cats.map((c) => (
                <Link
                  key={c}
                  to="/beyond/designs"
                  search={{ cat: c }}
                  resetScroll={false}
                  aria-current={active === c ? "true" : undefined}
                  className={chipClass(active === c)}
                >
                  {c}
                </Link>
              ))}
            </nav>
          )}
          <DesignWall key={active ?? "all"} designs={shown} content={content} />
        </>
      )}
    </>
  );
}
