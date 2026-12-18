import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import {
  formatRange,
  canonical,
  pageMeta,
  pageTitle,
  siteQuery,
  sortTimeline,
  t,
} from "@/lib/site";
import type { Experience, ExperienceKind } from "@/lib/site.types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/experience")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => ({
    meta: pageMeta(
      pageTitle(loaderData, "experience.page_title"),
      loaderData ? t(loaderData.content, "experience.page_intro") : "",
      "/experience",
    ),
    links: canonical("/experience"),
  }),
  component: ExperiencePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

// Lane on the commit graph: 0 is the main line, 1 and 2 are branches.
const LANE: Record<ExperienceKind, number> = { work: 0, education: 0, research: 1, hackathon: 2 };
const MAIN_X = 7;
const LANE_GAP = 20;
const DOT_Y = 14;
const CURVE = 26;

/** One commit: its dot on the graph and, for a branch, the fork out of main and the merge back. */
function Graph({ lane, current }: { lane: number; current: boolean }) {
  const x = MAIN_X + lane * LANE_GAP;
  const fork = `M ${MAIN_X} ${DOT_Y + CURVE} C ${MAIN_X} ${DOT_Y + CURVE / 2}, ${x} ${DOT_Y + CURVE / 2}, ${x} ${DOT_Y}`;
  return (
    <div aria-hidden className="absolute inset-y-0 left-0 w-14">
      {lane > 0 && (
        <svg
          className="absolute left-0 top-0 overflow-visible text-primary"
          width={56}
          height={DOT_Y + CURVE}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path d={fork} />
        </svg>
      )}
      <span
        className={cn(
          "absolute size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-background",
          lane > 0 || current ? "border-primary" : "border-foreground",
          current && "bg-primary",
        )}
        style={{ left: x, top: DOT_Y }}
      />
    </div>
  );
}

function Commit({ item, content }: { item: Experience; content: Record<string, string> }) {
  const lane = LANE[item.kind];
  return (
    <li className="relative pb-12 pl-14 last:pb-2 sm:pl-20">
      <Graph lane={lane} current={item.is_current} />
      <Reveal>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
          <span
            className={cn(
              "rounded-full border px-2 py-0.5",
              lane > 0 && "border-primary/40 text-primary",
            )}
          >
            {t(content, `experience.branch.${item.kind}`)}
          </span>
          <span>{item.id.slice(0, 7)}</span>
          <span>
            {formatRange(
              item.start_date,
              item.end_date,
              item.is_current,
              t(content, "experience.present"),
              item.kind !== "work",
            )}
          </span>
        </p>
        <h2 className="mt-2.5 text-lg font-medium">
          {item.role} <span className="text-muted-foreground">· {item.company}</span>
        </h2>
        {item.location && <p className="mt-1 text-sm text-muted-foreground">{item.location}</p>}
        {item.bullets.length > 0 && (
          <ul className="mt-3 max-w-2xl space-y-2">
            {item.bullets.map((b) => (
              <li key={b} className="relative pl-5 leading-relaxed">
                <span className="absolute left-0 top-0 font-mono text-primary">+</span>
                {b}
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </li>
  );
}

function ExperiencePage() {
  const { content, experience, skills } = useSite();
  const log = sortTimeline(experience);
  const categories = [...new Set(skills.map((s) => s.category ?? ""))];

  return (
    <>
      <PageHeader
        title={t(content, "experience.page_title")}
        intro={t(content, "experience.page_intro")}
      />
      {log.length === 0 ? (
        <p className="tile p-10 text-center text-muted-foreground">
          {t(content, "experience.empty")}
        </p>
      ) : (
        <ol className="relative">
          {/* The main line that every commit sits on or branches from. */}
          <span
            aria-hidden
            className="absolute bottom-0 w-px bg-border"
            style={{ left: MAIN_X, top: DOT_Y }}
          />
          {log.map((item) => (
            <Commit key={item.id} item={item} content={content} />
          ))}
        </ol>
      )}
      {skills.length > 0 && (
        <section className="mt-16 grid gap-3 border-t py-10 md:grid-cols-4 md:gap-6">
          <h2 className="label-mono pt-1">{t(content, "skills.title")}</h2>
          <dl className="space-y-6 md:col-span-3">
            {categories.map((c) => (
              <Reveal key={c}>
                {c && <dt className="text-sm text-muted-foreground">{c}</dt>}
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {skills
                    .filter((s) => (s.category ?? "") === c)
                    .map((s) => (
                      <span
                        key={s.id}
                        className="rounded-full border px-2.5 py-1 font-mono text-xs"
                      >
                        {s.name}
                      </span>
                    ))}
                </dd>
              </Reveal>
            ))}
          </dl>
        </section>
      )}
    </>
  );
}
