import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { MotionStyle } from "motion/react";
import type { ReactNode } from "react";

import { SECTION_PATHS } from "@/lib/navigation";
import { t } from "@/lib/site";
import type { SiteData, Tile } from "@/lib/site.types";
import { cn } from "@/lib/utils";
import { CountUp } from "./count-up";
import { DecodeText } from "./decode-text";
import { Reveal } from "./reveal";
import { StatusBadge } from "./status-badge";

const buttonBase =
  "inline-flex h-11 items-center rounded-full px-5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function TileLabel({ children }: { children: ReactNode }) {
  return <p className="label-mono">{children}</p>;
}

function IntroTile({ site }: { site: SiteData }) {
  const { settings, content } = site;
  return (
    <div className="flex h-full flex-col justify-between gap-10 p-7 sm:p-10">
      <p className="label-mono flex items-center gap-2">
        <span className="h-px w-6 bg-primary" />
        {settings.role_label}
      </p>
      <div>
        <h1 className="max-w-2xl text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
          <DecodeText text={settings.headline ?? ""} enabled={settings.effect_decode} />
        </h1>
        {settings.intro && (
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">{settings.intro}</p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/"
            hash="work"
            className={cn(buttonBase, "bg-primary text-primary-foreground hover:bg-primary/90")}
          >
            {t(content, "hero.view_work")}
          </Link>
          {settings.resume_url && (
            <a
              href={settings.resume_url}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonBase, "gap-1.5 border hover:bg-secondary")}
            >
              {t(content, "hero.resume")}
              <ArrowUpRight className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusTile({ site, tile }: { site: SiteData; tile: Tile }) {
  const { settings } = site;
  return (
    <div className="flex h-full flex-col justify-between gap-6 p-6">
      {tile.title && <TileLabel>{tile.title}</TileLabel>}
      <div>
        <p className="flex items-center gap-2.5 font-medium">
          <span className="relative flex size-2.5">
            {settings.status_available && (
              <span className="status-pulse absolute inset-0 rounded-full bg-success" />
            )}
            <span
              className={cn(
                "relative size-2.5 rounded-full",
                settings.status_available ? "bg-success" : "bg-muted-foreground",
              )}
            />
          </span>
          {settings.status_text}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {[settings.location, settings.timezone].filter(Boolean).join(" · ")}
        </p>
      </div>
    </div>
  );
}

function NowTile({ site, tile }: { site: SiteData; tile: Tile }) {
  const current = site.experience.find((e) => e.is_current);
  return (
    <div className="flex h-full flex-col justify-between gap-6 p-6">
      {tile.title && <TileLabel>{tile.title}</TileLabel>}
      {current ? (
        <div>
          <p className="font-medium">{current.role}</p>
          <p className="mt-2 text-sm text-muted-foreground">{current.company}</p>
        </div>
      ) : (
        tile.body && <p className="text-sm text-muted-foreground">{tile.body}</p>
      )}
    </div>
  );
}

function MetricsTile({ site, tile }: { site: SiteData; tile: Tile }) {
  return (
    <div className="flex h-full flex-col justify-between gap-6 p-6">
      {tile.title && <TileLabel>{tile.title}</TileLabel>}
      <dl className="grid grid-cols-3 gap-4">
        {site.metrics.slice(0, 3).map((m) => (
          <div key={m.id} className="flex flex-col-reverse gap-1">
            <dt className="text-sm text-muted-foreground">{m.label}</dt>
            <dd className="text-3xl font-semibold tracking-tight sm:text-4xl">
              <CountUp value={m.value} suffix={m.suffix} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function PaperTile({ site, tile }: { site: SiteData; tile: Tile }) {
  const paper = site.publications[0];
  return (
    <div className="group flex h-full flex-col justify-between gap-6 rounded-2xl p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      <div className="flex items-start justify-between gap-3">
        {tile.title && <TileLabel>{tile.title}</TileLabel>}
        {paper && <StatusBadge status={paper.pub_status} content={site.content} />}
      </div>
      {paper ? (
        <div>
          <p className="text-lg font-medium leading-snug underline-offset-4 group-hover:underline">
            {paper.title}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{paper.venue}</p>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t(site.content, "paper.empty")}</p>
      )}
    </div>
  );
}

function StackTile({ site, tile }: { site: SiteData; tile: Tile }) {
  return (
    <div className="flex h-full flex-col justify-between gap-6 p-6">
      {tile.title && <TileLabel>{tile.title}</TileLabel>}
      <ul className="flex flex-wrap gap-1.5">
        {site.skills.map((s) => (
          <li key={s.id} className="rounded-full border px-2.5 py-1 font-mono text-xs">
            {s.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CurrentlyTile({ site, tile }: { site: SiteData; tile: Tile }) {
  return (
    <div className="flex h-full flex-col justify-between gap-6 p-6">
      {tile.title && <TileLabel>{tile.title}</TileLabel>}
      {site.currently.length ? (
        <dl className="grid gap-3">
          {site.currently.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-3"
            >
              <dt className="label-mono">{item.label}</dt>
              <dd className="min-w-0 font-medium">{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm text-muted-foreground">{t(site.content, "currently.empty")}</p>
      )}
    </div>
  );
}

function CustomTile({ tile }: { tile: Tile }) {
  return (
    <div className="flex h-full flex-col justify-between gap-6 p-6">
      {tile.title && <TileLabel>{tile.title}</TileLabel>}
      {tile.body && <p>{tile.body}</p>}
    </div>
  );
}

function renderTile(tile: Tile, site: SiteData) {
  switch (tile.type) {
    case "intro":
      return <IntroTile site={site} />;
    case "status":
      return <StatusTile site={site} tile={tile} />;
    case "now":
      return <NowTile site={site} tile={tile} />;
    case "metrics":
      return <MetricsTile site={site} tile={tile} />;
    case "paper":
      return <PaperTile site={site} tile={tile} />;
    case "stack":
      return <StackTile site={site} tile={tile} />;
    case "currently":
      return <CurrentlyTile site={site} tile={tile} />;
    case "custom":
      return <CustomTile tile={tile} />;
  }
}

/** One tile's content, also used by the admin's live tile preview. */
export function TileBody({ tile, site }: { tile: Tile; site: SiteData }) {
  return renderTile(tile, site);
}

/** 4 columns on desktop, 1 on mobile. Spans and order come from the bento_tiles table. */
export function Bento({ site }: { site: SiteData }) {
  return (
    <section className="grid grid-cols-1 gap-3 pt-6 sm:gap-4 sm:pt-10 md:grid-cols-4 md:auto-rows-[minmax(11rem,auto)]">
      {site.tiles.map((tile, i) => (
        <Reveal
          key={tile.id}
          delay={Math.min(i * 0.05, 0.3)}
          glow
          className={cn(
            "tile relative md:[grid-column:span_var(--cs)] md:[grid-row:span_var(--rs)]",
            tile.link && "tile-lift",
          )}
          style={{ "--cs": tile.col_span, "--rs": tile.row_span } as MotionStyle}
        >
          {tile.link && tile.type !== "intro" ? (
            <Link
              to={SECTION_PATHS[tile.link]}
              className="group relative block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {renderTile(tile, site)}
              <ArrowUpRight
                aria-hidden
                className="bento-arrow absolute bottom-5 right-5 size-4 text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
              />
            </Link>
          ) : (
            renderTile(tile, site)
          )}
        </Reveal>
      ))}
    </section>
  );
}
