import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink, Inbox } from "lucide-react";

import { RouteError } from "@/components/site/route-states";
import { Button } from "@/components/ui/button";
import { adminDb, SECTIONS } from "@/lib/admin";

async function count(table: string, unreadOnly = false): Promise<number> {
  let q = adminDb.from(table).select("id", { count: "exact", head: true });
  if (unreadOnly) q = q.eq("is_read", false);
  const { count: n, error } = await q;
  if (error) throw new Error(error.message);
  return n ?? 0;
}

const dashboardQuery = queryOptions({
  queryKey: ["admin", "dashboard"],
  queryFn: async () => {
    const [sections, texts, tiles, messages, unread] = await Promise.all([
      Promise.all(
        SECTIONS.map(async (s) => ({ key: s.key, title: s.title, n: await count(s.table) })),
      ),
      count("content_blocks"),
      count("bento_tiles"),
      count("messages"),
      count("messages", true),
    ]);
    return { sections, texts, tiles, messages, unread };
  },
});

export const Route = createFileRoute("/jackal/_auth/_panel/")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(dashboardQuery),
  component: Dashboard,
  errorComponent: RouteError,
});

const card =
  "tile flex flex-col-reverse gap-1 p-5 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring";

function Dashboard() {
  const { data } = useSuspenseQuery(dashboardQuery);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">Dashboard</h1>
        <Button asChild>
          <a href="/" target="_blank" rel="noreferrer">
            <ExternalLink className="size-4" /> View site
          </a>
        </Button>
      </div>

      <Link
        to="/jackal/messages"
        className="tile mt-6 flex items-center gap-4 p-5 transition-colors hover:bg-secondary"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Inbox className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-2xl font-semibold tracking-tight" data-testid="unread-count">
            {data.unread}
          </span>
          <span className="block text-sm text-muted-foreground">
            unread {data.unread === 1 ? "message" : "messages"} · {data.messages} in total
          </span>
        </span>
      </Link>

      <h2 className="label-mono mt-10">Content</h2>
      <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {data.sections.map((s) => (
          <Link key={s.key} to="/jackal/$section" params={{ section: s.key }} className={card}>
            <dt className="text-sm text-muted-foreground">{s.title}</dt>
            <dd className="text-3xl font-semibold tracking-tight">{s.n}</dd>
          </Link>
        ))}
        <Link to="/jackal/tiles" className={card}>
          <dt className="text-sm text-muted-foreground">Homepage tiles</dt>
          <dd className="text-3xl font-semibold tracking-tight">{data.tiles}</dd>
        </Link>
        <Link to="/jackal/texts" className={card}>
          <dt className="text-sm text-muted-foreground">Texts</dt>
          <dd className="text-3xl font-semibold tracking-tight">{data.texts}</dd>
        </Link>
      </dl>
    </div>
  );
}
