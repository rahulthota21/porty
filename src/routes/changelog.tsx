import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { RichText } from "@/components/site/rich-text";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { formatDay, groupChangelog } from "@/lib/extras";
import { canonical, pageMeta, pageTitle, siteQuery, t } from "@/lib/site";
import type { ChangelogType } from "@/lib/site.types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/changelog")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => ({
    meta: pageMeta(
      pageTitle(loaderData, "changelog.page_title"),
      loaderData ? t(loaderData.content, "changelog.page_intro") : "",
      "/changelog",
    ),
    links: canonical("/changelog"),
  }),
  component: ChangelogPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const badge: Record<ChangelogType, string> = {
  new: "border-primary/30 bg-primary/10 text-primary",
  improved: "text-foreground",
  fixed: "border-dashed text-muted-foreground",
};

function ChangelogPage() {
  const { content, changelog } = useSite();
  const groups = groupChangelog(changelog);
  return (
    <>
      <PageHeader
        title={t(content, "changelog.page_title")}
        intro={t(content, "changelog.page_intro")}
      />
      {groups.length === 0 ? (
        <p className="tile p-10 text-center text-muted-foreground">
          {t(content, "common.coming_soon")}
        </p>
      ) : (
        <div>
          {groups.map((g) => (
            <Reveal key={g.date} className="grid gap-3 border-t py-8 md:grid-cols-4 md:gap-6">
              <h2 className="label-mono pt-1">
                <time dateTime={g.date}>{formatDay(g.date)}</time>
              </h2>
              <ul className="space-y-6 md:col-span-3">
                {g.entries.map((e) => (
                  <li key={e.id}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 font-mono text-[0.6875rem] uppercase tracking-wider",
                          badge[e.type],
                        )}
                      >
                        {t(content, `changelog.type.${e.type}`)}
                      </span>
                      {e.version && (
                        <span className="font-mono text-xs text-muted-foreground">{e.version}</span>
                      )}
                    </div>
                    <h3 className="mt-2 text-lg font-medium">{e.title}</h3>
                    {e.description && (
                      <RichText
                        value={e.description}
                        className="mt-1 max-w-2xl text-muted-foreground"
                      />
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
