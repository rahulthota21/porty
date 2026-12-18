import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { PageHeader } from "@/components/site/page-header";
import { ProjectCard } from "@/components/site/project-card";
import { Reveal } from "@/components/site/reveal";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { allTags, filterByTag, canonical, pageMeta, pageTitle, siteQuery, t } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/work/")({
  staticData: { sitemap: true },
  validateSearch: z.object({ tag: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => ({
    meta: pageMeta(
      pageTitle(loaderData, "work.page_title"),
      loaderData ? t(loaderData.content, "work.page_intro") : "",
      "/work",
    ),
    links: canonical("/work"),
  }),
  component: WorkPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const chip =
  "press rounded-full border px-3 py-1.5 font-mono text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function WorkPage() {
  const { content, projects } = useSite();
  const { tag } = Route.useSearch();
  const tags = allTags(projects);
  const active = tag && tags.includes(tag) ? tag : undefined;
  const shown = filterByTag(projects, active);
  const chipClass = (on: boolean) =>
    cn(
      chip,
      on
        ? "chip-pop border-foreground bg-foreground text-background"
        : "text-muted-foreground hover:text-foreground",
    );

  return (
    <>
      <PageHeader title={t(content, "work.page_title")} intro={t(content, "work.page_intro")} />
      {tags.length > 0 && (
        <nav aria-label={t(content, "work.filter_label")} className="flex flex-wrap gap-1.5 pb-10">
          <Link to="/work" search={{}} resetScroll={false} className={chipClass(!active)}>
            {t(content, "work.filter_all")}
          </Link>
          {tags.map((tg) => (
            <Link
              key={tg}
              to="/work"
              search={{ tag: tg }}
              resetScroll={false}
              aria-current={active === tg ? "true" : undefined}
              className={chipClass(active === tg)}
            >
              {tg}
            </Link>
          ))}
        </nav>
      )}
      {shown.length === 0 ? (
        <p className="tile p-10 text-center text-muted-foreground">
          {t(content, projects.length === 0 ? "work.empty" : "work.filter_empty")}
        </p>
      ) : (
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
          {shown.map((p, i) => (
            <Reveal key={p.id} delay={(i % 2) * 0.08}>
              <ProjectCard project={p} viewLabel={t(content, "work.view_pill")} priority={i < 2} />
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
