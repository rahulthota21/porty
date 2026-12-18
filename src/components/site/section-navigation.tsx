import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, BookOpen, BriefcaseBusiness, Feather, FolderKanban, Mail } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";

import {
  dockVisible,
  nextDestinations,
  pageKey,
  previewText,
  SECTION_PATHS,
  SECTIONS,
  type SectionTarget,
} from "@/lib/navigation";
import { t } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useSite } from "./use-site";

const icons = {
  work: FolderKanban,
  research: BookOpen,
  experience: BriefcaseBusiness,
  contact: Mail,
  beyond: Feather,
};
// Five tiles sit in one row on wide screens; on phones the odd one out spans the full width.
const exploreCols: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
};
const card =
  "tile tile-lift group flex min-w-0 flex-col p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";
const arrow =
  "size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transform-none";

export function Explore() {
  const site = useSite();
  if (!site.explore.length) return null;
  return (
    <section aria-labelledby="explore-title" className="pt-8 sm:pt-10">
      <h2 id="explore-title" className="label-mono mb-3">
        {t(site.content, "explore.title")}
      </h2>
      <div
        className={cn(
          "grid grid-cols-2 gap-3 *:last:odd:col-span-2 lg:*:last:odd:col-span-1",
          exploreCols[site.explore.length] ?? "lg:grid-cols-4",
        )}
      >
        {site.explore.map((tile) => {
          const Icon = icons[tile.target];
          const preview = previewText(tile.preview_template, site);
          return (
            <Link key={tile.id} to={SECTION_PATHS[tile.target]} data-glow="" className={card}>
              <div className="mb-5 flex items-center justify-between gap-2 text-primary">
                <Icon aria-hidden className="size-5" />
                <ArrowRight aria-hidden className={arrow} />
              </div>
              <h3 className="font-medium">{tile.label}</h3>
              <p
                className="mt-1 truncate text-xs leading-5 text-muted-foreground sm:text-sm"
                title={preview}
              >
                {preview}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function WhereNext() {
  const site = useSite();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const key = pageKey(pathname);
  const config = site.nextLinks.find((c) => c.page === key);
  if (!config) return null;
  const links = nextDestinations(
    config,
    site.projects,
    key === "project" ? pathname.split("/")[2] : undefined,
  );
  if (!links.length) return null;
  return (
    <nav aria-labelledby="where-next-title" className="mt-20 border-t pt-8 sm:mt-24">
      <h2 id="where-next-title" className="label-mono mb-4">
        {t(site.content, "next.title")}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {links.map((destination) => {
          const body = (
            <>
              <span className="min-w-0">
                <span className="label-mono">
                  {destination.target === "next_project"
                    ? t(site.content, "project.next")
                    : t(site.content, `nav.${destination.target}`)}
                </span>
                <span className="mt-2 block text-lg font-medium">
                  {destination.target === "next_project"
                    ? destination.project.title
                    : previewText(
                        site.explore.find((e) => e.target === destination.target)
                          ?.preview_template ?? "",
                        site,
                      )}
                </span>
              </span>
              <ArrowRight aria-hidden className={cn(arrow, "size-5 text-primary")} />
            </>
          );
          const classes = cn(card, "flex-row items-center justify-between gap-5");
          return destination.target === "next_project" ? (
            <Link
              key={destination.target}
              to="/work/$slug"
              params={{ slug: destination.project.slug }}
              className={classes}
            >
              {body}
            </Link>
          ) : (
            <Link
              key={destination.target}
              to={SECTION_PATHS[destination.target]}
              className={classes}
            >
              {body}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function FloatingDock({
  header,
  footer,
}: {
  header: RefObject<HTMLElement | null>;
  footer: RefObject<HTMLElement | null>;
}) {
  const { settings, content } = useSite();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const dock = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const top = header.current;
    const bottom = footer.current;
    if (!top || !bottom || !settings.dock_enabled) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = bottom.getBoundingClientRect();
      // Keep the existing sticky navbar unchanged: use its original scroll position.
      const visible = dockVisible(
        true,
        window.scrollY > top.offsetHeight + 32,
        rect.top < window.innerHeight && rect.bottom > 0,
      );
      if (!visible && dock.current?.contains(document.activeElement)) {
        top.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
      }
      setShown(visible);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(schedule);
    const ro = new ResizeObserver(schedule);
    io.observe(bottom);
    ro.observe(top);
    ro.observe(bottom);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [settings.dock_enabled, pathname, header, footer]);
  if (!settings.dock_enabled) return null;
  return (
    <nav
      ref={dock}
      aria-label={t(content, "dock.label")}
      aria-hidden={!shown}
      inert={!shown}
      data-visible={shown}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          const rect = footer.current?.getBoundingClientRect();
          setShown(
            dockVisible(
              settings.dock_enabled,
              window.scrollY > (header.current?.offsetHeight ?? 0) + 32,
              !!rect && rect.top < window.innerHeight && rect.bottom > 0,
            ),
          );
        }
      }}
      className="navigation-dock fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-30 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center rounded-full border bg-background/95 p-1.5 shadow-lg backdrop-blur-md"
    >
      {SECTIONS.map((target: SectionTarget) => {
        const Icon = icons[target];
        const active =
          pathname === SECTION_PATHS[target] ||
          (target === "work" && pathname.startsWith("/work/")) ||
          (target === "beyond" && pageKey(pathname) === "beyond");
        return (
          <Link
            key={target}
            to={SECTION_PATHS[target]}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group/dock press flex min-h-11 min-w-12 flex-col items-center justify-center gap-1 rounded-full px-2.5 py-2 text-[10px] focus-visible:outline-2 focus-visible:outline-ring whitespace-nowrap sm:flex-row sm:gap-2 sm:px-3 sm:text-xs",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            <Icon
              aria-hidden
              className="size-4 transition-transform duration-200 group-hover/dock:-translate-y-0.5 motion-reduce:transform-none"
            />
            {t(content, `nav.${target}`)}
          </Link>
        );
      })}
    </nav>
  );
}
