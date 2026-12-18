import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";

import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { FavGroup, FavList, ListItem, ListLayout } from "@/lib/beyond";
import { focalPosition } from "@/lib/focal";
import { safeHref } from "@/lib/rich";
import { t } from "@/lib/site";
import { cn } from "@/lib/utils";
import { chipClass } from "./chips";

const SHAPE: Record<ListLayout, string> = {
  poster: "aspect-[2/3] rounded-xl",
  portrait: "aspect-[3/4] rounded-xl",
  square: "aspect-square rounded-xl",
  logo: "aspect-square rounded-full",
  text: "",
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

/** The picture of a list item in its list's shape; initials stand in when there is none. */
export function Thumb({
  item,
  layout,
  className,
}: {
  item: ListItem;
  layout: ListLayout;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rank-thumb relative block overflow-hidden border bg-secondary",
        SHAPE[layout],
        className,
      )}
    >
      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.alt ?? ""}
          loading="lazy"
          style={{ objectPosition: focalPosition(item.image_focus) }}
          className={cn("size-full", layout === "logo" ? "object-contain p-4" : "object-cover")}
        />
      ) : (
        <span
          aria-hidden
          className="flex size-full items-center justify-center text-2xl font-semibold text-muted-foreground"
        >
          {initials(item.name)}
        </span>
      )}
    </span>
  );
}

/** A large outlined number, drawn as SVG so the outline is crisp in every browser. */
export function Rank({ n, className }: { n: number; className?: string }) {
  const width = 22 + String(n).length * 62;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} 100`}
      className={cn("shrink-0 text-muted-foreground/70", className)}
    >
      <text
        x={width - 4}
        y="97"
        textAnchor="end"
        fontSize="130"
        fontWeight="800"
        letterSpacing="-8"
        className="rank-num font-sans"
      >
        {n}
      </text>
    </svg>
  );
}

function ScrollerItem({
  item,
  list,
  onOpen,
}: {
  item: ListItem;
  list: FavList;
  onOpen: () => void;
}) {
  const label = list.show_ranks ? `${item.rank}. ${item.name}` : item.name;
  if (list.layout === "text") {
    return (
      <button
        type="button"
        aria-label={label}
        onClick={onOpen}
        className="tile tile-lift group flex h-full w-48 flex-col p-4 text-left focus-visible:outline-2 focus-visible:outline-ring"
      >
        {list.show_ranks && <Rank n={item.rank} className="mb-3 h-10 self-start" />}
        <span className="font-medium">{item.name}</span>
        {item.subtitle && (
          <span className="mt-1 text-xs text-muted-foreground">{item.subtitle}</span>
        )}
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onOpen}
      className="group block rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <span className="flex items-end">
        {list.show_ranks && <Rank n={item.rank} className="h-24 sm:h-28" />}
        <Thumb
          item={item}
          layout={list.layout}
          className={cn("w-28 sm:w-32", list.show_ranks && "-ml-5")}
        />
      </span>
      <span className="mt-3 block w-0 min-w-full truncate text-sm font-medium">{item.name}</span>
      {item.subtitle && (
        <span className="block w-0 min-w-full truncate text-xs text-muted-foreground">
          {item.subtitle}
        </span>
      )}
    </button>
  );
}

const round =
  "press hidden size-9 items-center justify-center rounded-full border text-muted-foreground hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-ring sm:flex";

function ListRow({
  list,
  content,
  onOpen,
}: {
  list: FavList;
  content: Record<string, string>;
  onOpen: (item: ListItem) => void;
}) {
  const scroller = useRef<HTMLUListElement>(null);
  const scroll = (dir: number) =>
    scroller.current?.scrollBy({
      left: dir * scroller.current.clientWidth * 0.8,
      behavior: "smooth",
    });
  return (
    <section aria-labelledby={`list-${list.id}`} data-testid="fav-list">
      <div className="mb-5 flex flex-wrap items-end gap-x-4 gap-y-2">
        <div className="mr-auto min-w-0">
          <h3 id={`list-${list.id}`} className="text-lg font-medium">
            {list.title}
          </h3>
          {list.description && (
            <p className="mt-0.5 text-sm text-muted-foreground">{list.description}</p>
          )}
        </div>
        <button
          type="button"
          aria-label={t(content, "lists.scroll_prev")}
          onClick={() => scroll(-1)}
          className={round}
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          aria-label={t(content, "lists.scroll_next")}
          onClick={() => scroll(1)}
          className={round}
        >
          <ChevronRight className="size-4" />
        </button>
        <SeeAll to="/beyond/lists/$slug" params={{ slug: list.slug }}>
          {t(content, "beyond.see_all")} · {list.total}
        </SeeAll>
      </div>
      <ul
        ref={scroller}
        className="no-scrollbar fade-right -mx-5 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 pt-2 sm:-mx-8 sm:scroll-px-8 sm:px-8"
      >
        {list.items.map((item, i) => (
          <li
            key={item.id}
            className="fade-up-intro flex shrink-0 snap-start"
            style={{ animationDelay: `${Math.min(i, 10) * 0.05}s` }}
          >
            <ScrollerItem item={item} list={list} onOpen={() => onOpen(item)} />
          </li>
        ))}
        <li aria-hidden className="w-6 shrink-0" />
      </ul>
    </section>
  );
}

type LinkTarget =
  | { to: "/beyond/lists/$slug"; params: { slug: string } }
  | { to: "/beyond/designs" | "/blog" | "/beyond"; params?: undefined };

/** "See all" link whose arrow slides right on hover. */
export function SeeAll({ children, ...target }: LinkTarget & { children: React.ReactNode }) {
  const cls =
    "group inline-flex shrink-0 items-center gap-1 rounded-full text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";
  const inner = (
    <>
      {children}
      <ArrowRight
        aria-hidden
        className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
      />
    </>
  );
  return target.to === "/beyond/lists/$slug" ? (
    <Link to={target.to} params={target.params} className={cls}>
      {inner}
    </Link>
  ) : (
    <Link to={target.to} className={cls}>
      {inner}
    </Link>
  );
}

/** Side panel with everything about one item: picture, note, tags and its link. */
export function ItemDrawer({
  open,
  list,
  content,
  onClose,
}: {
  open: ListItem | null;
  list: Pick<FavList, "layout" | "show_ranks" | "title">;
  content: Record<string, string>;
  onClose: () => void;
}) {
  const href = safeHref(open?.link);
  return (
    <Sheet open={open !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent data-testid="item-drawer" className="w-full overflow-y-auto sm:max-w-md">
        {open && (
          <div className="pt-6">
            <p className="label-mono">
              {list.title}
              {list.show_ranks && ` · #${open.rank}`}
            </p>
            {list.layout !== "text" && open.image_url && (
              <Thumb item={open} layout={list.layout} className="mt-5 w-40" />
            )}
            <SheetTitle className="mt-5 text-2xl font-semibold tracking-tight">
              {open.name}
            </SheetTitle>
            <SheetDescription className={open.subtitle ? "mt-1" : "sr-only"}>
              {open.subtitle ?? open.name}
            </SheetDescription>
            {open.tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {open.tags.map((tag) => (
                  <li key={tag} className="rounded-full border px-2.5 py-1 font-mono text-xs">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
            {open.note && (
              <p className="mt-6 whitespace-pre-line leading-relaxed text-muted-foreground">
                {open.note}
              </p>
            )}
            {href && (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="group mt-6 inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"
              >
                {t(content, "lists.open_link")}
                <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none" />
              </a>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

/** Favorites: a chip per group, then each list as a "Top 10" style scroller. */
export function Favorites({
  groups,
  content,
}: {
  groups: FavGroup[];
  content: Record<string, string>;
}) {
  const [active, setActive] = useState(groups[0]?.id);
  const [open, setOpen] = useState<{ item: ListItem; list: FavList } | null>(null);
  const group = groups.find((g) => g.id === active) ?? groups[0];
  if (!group) return null;
  return (
    <div>
      {groups.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-1.5">
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={g.id === group.id}
              onClick={() => setActive(g.id)}
              className={chipClass(g.id === group.id)}
            >
              {g.name}
            </button>
          ))}
        </div>
      )}
      <div key={group.id} className="space-y-12">
        {group.lists.map((list) => (
          <ListRow
            key={list.id}
            list={list}
            content={content}
            onOpen={(item) => setOpen({ item, list })}
          />
        ))}
      </div>
      <ItemDrawer
        open={open?.item ?? null}
        list={open?.list ?? { layout: "text", show_ranks: false, title: "" }}
        content={content}
        onClose={() => setOpen(null)}
      />
    </div>
  );
}
