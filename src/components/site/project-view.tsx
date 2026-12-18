import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

import { t } from "@/lib/site";
import type { Project, Publication } from "@/lib/site.types";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { RichText } from "./rich-text";
import { StatusBadge } from "./status-badge";

export const viewTab = (on: boolean) =>
  cn(
    "rounded-full px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    on ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
  );

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Reveal className="grid gap-3 border-t py-10 md:grid-cols-4 md:gap-6">
      <h2 className="label-mono pt-1">{label}</h2>
      <div className="md:col-span-3">{children}</div>
    </Reveal>
  );
}

function Neighbor({
  project,
  label,
  align,
}: {
  project: Project;
  label: string;
  align: "left" | "right";
}) {
  return (
    <Link
      to="/work/$slug"
      params={{ slug: project.slug }}
      className={cn(
        "tile tile-lift group flex flex-col gap-2 p-6 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        align === "right" && "sm:col-start-2 sm:items-end sm:text-right",
      )}
    >
      <span className="label-mono flex items-center gap-1.5">
        {align === "left" && <ArrowLeft className="size-3.5" />}
        {label}
        {align === "right" && <ArrowRight className="size-3.5" />}
      </span>
      <span className="text-xl font-medium">{project.title}</span>
    </Link>
  );
}

/** The case study page body, shared by the public route and the admin's draft preview. */
export function ProjectView({
  project,
  quick,
  content,
  papers,
  previous,
  next,
  viewSwitch,
}: {
  project: Project;
  quick: boolean;
  content: Record<string, string>;
  papers: Publication[];
  previous?: Project | undefined;
  next?: Project | undefined;
  viewSwitch: ReactNode;
}) {
  const cs = project.case_study;
  const meta = [
    { label: t(content, "project.role"), value: project.role },
    { label: t(content, "project.period"), value: project.period },
  ].filter((m) => m.value);
  const links = [
    { label: t(content, "project.github"), href: project.github_url },
    { label: t(content, "project.live"), href: project.live_url },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href));

  return (
    <article>
      <Reveal className="pb-10 pt-14 sm:pt-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/work"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            ← {t(content, "project.back")}
          </Link>
          {viewSwitch}
        </div>
        <h1 className="mt-8 text-4xl font-semibold sm:text-6xl">{project.title}</h1>
        {project.summary && (
          <p className="mt-4 max-w-2xl text-xl text-muted-foreground">{project.summary}</p>
        )}
        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5">
          {meta.map((m) => (
            <div key={m.label}>
              <dt className="label-mono">{m.label}</dt>
              <dd className="mt-1.5">{m.value}</dd>
            </div>
          ))}
          {project.tags.length > 0 && (
            <div className="min-w-0">
              <dt className="label-mono">{t(content, "project.tags")}</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <Link
                    key={tag}
                    to="/work"
                    search={{ tag }}
                    className="rounded-full border px-2.5 py-1 font-mono text-xs transition-colors hover:border-foreground"
                  >
                    {tag}
                  </Link>
                ))}
              </dd>
            </div>
          )}
          {links.length > 0 && (
            <div>
              <dt className="label-mono">{t(content, "project.links")}</dt>
              <dd className="mt-1.5 flex flex-wrap gap-x-5">
                {links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                  >
                    {l.label}
                    <ArrowUpRight className="size-4" />
                  </a>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </Reveal>

      {!quick && project.cover_image_url && (
        <Reveal className="mb-14 overflow-hidden rounded-2xl border bg-muted">
          <img
            src={project.cover_image_url}
            alt=""
            width={1536}
            height={960}
            fetchPriority="high"
            className="aspect-[16/10] w-full object-cover sm:aspect-[21/9] dark:opacity-90"
          />
        </Reveal>
      )}

      <div>
        {cs.results.length > 0 && (
          <Section label={t(content, "project.results")}>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {cs.results.map((r) => (
                <div key={r.label} className="tile flex flex-col-reverse gap-1 p-5">
                  <dt className="text-sm text-muted-foreground">{r.label}</dt>
                  <dd className="text-3xl font-semibold tracking-tight">{r.value}</dd>
                </div>
              ))}
            </dl>
          </Section>
        )}
        {!quick && cs.problem && (
          <Section label={t(content, "project.problem")}>
            <RichText value={cs.problem} className="max-w-2xl text-lg leading-relaxed" />
          </Section>
        )}
        {!quick && cs.approach && (
          <Section label={t(content, "project.approach")}>
            <RichText value={cs.approach} className="max-w-2xl text-lg leading-relaxed" />
          </Section>
        )}
        {!quick && (cs.architecture_image_url || cs.components.length > 0) && (
          <Section label={t(content, "project.architecture")}>
            {cs.architecture_image_url && (
              <figure>
                <img
                  src={cs.architecture_image_url}
                  alt={cs.architecture_caption ?? ""}
                  loading="lazy"
                  className="w-full rounded-2xl border"
                />
                {cs.architecture_caption && (
                  <figcaption className="mt-3 text-sm text-muted-foreground">
                    {cs.architecture_caption}
                  </figcaption>
                )}
              </figure>
            )}
            {cs.components.length > 0 && (
              <ul
                className={cn(
                  "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
                  cs.architecture_image_url && "mt-6",
                )}
              >
                {cs.components.map((c, i) => (
                  <li key={`${c.name}-${i}`} className="tile flex flex-col gap-2 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-medium">{c.name}</h3>
                      {c.tech && (
                        <span className="rounded-full border px-2 py-0.5 font-mono text-[0.6875rem] text-muted-foreground">
                          {c.tech}
                        </span>
                      )}
                    </div>
                    {c.role && <p className="text-sm text-muted-foreground">{c.role}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Section>
        )}
        {!quick && cs.decisions.length > 0 && (
          <Section label={t(content, "project.decisions")}>
            <ul className="space-y-3">
              {cs.decisions.map((d, i) => (
                <li key={`${d.question}-${i}`} className="tile p-6">
                  <h3 className="text-lg font-medium">{d.question}</h3>
                  <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    {(
                      [
                        ["decision", d.decision],
                        ["alternatives", d.alternatives],
                        ["reasoning", d.reasoning],
                        ["tradeoff", d.tradeoff],
                      ] as const
                    )
                      .filter(([, value]) => value)
                      .map(([key, value]) => (
                        <div key={key}>
                          <dt className="label-mono">{t(content, `decision.${key}`)}</dt>
                          <dd className="mt-1.5 leading-relaxed">{value}</dd>
                        </div>
                      ))}
                  </dl>
                </li>
              ))}
            </ul>
          </Section>
        )}
        {!quick && cs.learnings && (
          <Section label={t(content, "project.learnings")}>
            <RichText value={cs.learnings} className="max-w-2xl text-lg leading-relaxed" />
          </Section>
        )}
        {!quick && papers.length > 0 && (
          <Section label={t(content, "project.paper")}>
            <ul className="space-y-3">
              {papers.map((p) => (
                <li key={p.id}>
                  <Link
                    to="/research"
                    hash={`paper-${p.id}`}
                    className="tile tile-lift group flex flex-wrap items-start justify-between gap-3 p-5 hover:bg-secondary"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium underline-offset-4 group-hover:underline">
                        {p.title}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {[p.venue, p.year].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <StatusBadge status={p.pub_status} content={content} />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>

      {(previous || next) && (
        <nav className="grid gap-3 border-t pt-10 sm:grid-cols-2 sm:gap-4">
          {previous && (
            <Neighbor project={previous} label={t(content, "project.previous")} align="left" />
          )}
          {next && <Neighbor project={next} label={t(content, "project.next")} align="right" />}
        </nav>
      )}
    </article>
  );
}
