import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Search } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { ItemDrawer, Rank, Thumb } from "@/components/site/fav-lists";
import { PageHeader } from "@/components/site/page-header";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { Input } from "@/components/ui/input";
import { searchItems, type ListItem } from "@/lib/beyond";
import { listQuery } from "@/lib/beyond.queries";
import { canonical, pageMeta, siteQuery, t } from "@/lib/site";

export const Route = createFileRoute("/beyond/lists/$slug")({
  staticData: { sitemap: true },
  validateSearch: z.object({ q: z.string().optional() }),
  loader: async ({ context, params }) => {
    const [site, list] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(listQuery(params.slug)),
    ]);
    if (!list) throw notFound();
    return { list, name: site.settings.name };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Portfolio" }, { name: "robots", content: "noindex" }] };
    }
    const { list, name } = loaderData;
    const path = `/beyond/lists/${list.slug}`;
    return {
      meta: pageMeta(`${list.title} — ${name}`, list.description ?? list.title, path),
      links: canonical(path),
    };
  },
  component: ListPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ListPage() {
  const { list } = Route.useLoaderData();
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { content } = useSite();
  const [open, setOpen] = useState<ListItem | null>(null);
  const shown = searchItems(list.items, q);
  const label = (item: ListItem) => (list.show_ranks ? `${item.rank}. ${item.name}` : item.name);

  return (
    <>
      <PageHeader title={list.title} intro={list.description}>
        <p className="label-mono mt-4">
          {list.total} {t(content, "lists.count")}
        </p>
        <Link
          to="/beyond"
          className="group mt-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1 motion-reduce:transform-none" />
          {t(content, "beyond.back")}
        </Link>
      </PageHeader>

      <div className="relative mb-10 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label={t(content, "lists.search")}
          placeholder={t(content, "lists.search")}
          value={q ?? ""}
          onChange={(e) => {
            const value = e.target.value;
            void navigate({
              to: ".",
              search: value ? { q: value } : {},
              replace: true,
              resetScroll: false,
            });
          }}
          className="rounded-full pl-9"
        />
      </div>

      {shown.length === 0 ? (
        <p className="tile p-10 text-center text-muted-foreground">
          {t(content, "lists.search_empty")}
        </p>
      ) : list.layout === "text" ? (
        <ol className="grid gap-2 sm:grid-cols-2">
          {shown.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-label={label(item)}
                onClick={() => setOpen(item)}
                className="tile tile-lift group grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-4 text-left focus-visible:outline-2 focus-visible:outline-ring"
              >
                {list.show_ranks && <Rank n={item.rank} className="h-9" />}
                <span className="min-w-0">
                  <span className="block truncate font-medium">{item.name}</span>
                  {item.subtitle && (
                    <span className="block truncate text-sm text-muted-foreground">
                      {item.subtitle}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <ol className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {shown.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-label={label(item)}
                onClick={() => setOpen(item)}
                className="group block w-full rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <span className="relative block">
                  <Thumb item={item} layout={list.layout} className="w-full" />
                  {list.show_ranks && (
                    <Rank n={item.rank} className="absolute -bottom-3 -left-2 h-14" />
                  )}
                </span>
                <span className="mt-5 block truncate text-sm font-medium">{item.name}</span>
                {item.subtitle && (
                  <span className="block truncate text-xs text-muted-foreground">
                    {item.subtitle}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
      )}
      <ItemDrawer open={open} list={list} content={content} onClose={() => setOpen(null)} />
    </>
  );
}
