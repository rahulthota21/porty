import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { canonical, pageMeta, pageTitle, siteQuery, t } from "@/lib/site";

export const Route = createFileRoute("/uses")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => ({
    meta: pageMeta(
      pageTitle(loaderData, "uses.page_title"),
      loaderData ? t(loaderData.content, "uses.page_intro") : "",
      "/uses",
    ),
    links: canonical("/uses"),
  }),
  component: UsesPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function UsesPage() {
  const { content, uses } = useSite();
  return (
    <>
      <PageHeader title={t(content, "uses.page_title")} intro={t(content, "uses.page_intro")} />
      {uses.length === 0 ? (
        <p className="tile p-10 text-center text-muted-foreground">
          {t(content, "common.coming_soon")}
        </p>
      ) : (
        <div>
          {uses.map((cat) => (
            <Reveal key={cat.id} className="grid gap-3 border-t py-8 md:grid-cols-4 md:gap-6">
              <h2 className="label-mono pt-1">{cat.name}</h2>
              <ul className="grid gap-3 sm:grid-cols-2 md:col-span-3">
                {cat.items.map((item) => (
                  <li key={item.id} className="tile flex min-w-0 gap-4 p-5">
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt=""
                        width={56}
                        height={56}
                        loading="lazy"
                        className="size-14 shrink-0 rounded-xl border object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium">{item.name}</h3>
                        {item.recommended && (
                          <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-wider text-primary">
                            {t(content, "uses.recommended")}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                      )}
                      {item.link && (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noreferrer"
                          className="group mt-2 inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"
                        >
                          {t(content, "uses.visit")}
                          <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
                        </a>
                      )}
                    </div>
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
