import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, ChevronDown, Copy, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Hint } from "@/components/site/hint";
import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { RichText } from "@/components/site/rich-text";
import { StatusBadge } from "@/components/site/status-badge";
import { useSite } from "@/components/site/use-site";
import { formatCitation, canonical, pageMeta, pageTitle, siteQuery, t, toBibtex } from "@/lib/site";
import type { Project, Publication } from "@/lib/site.types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/research")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => ({
    meta: pageMeta(
      pageTitle(loaderData, "research.page_title"),
      loaderData ? t(loaderData.content, "research.page_intro") : "",
      "/research",
    ),
    links: canonical("/research"),
  }),
  component: ResearchPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const action =
  "group inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm press hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Copies text and shows a tick for a moment, so the click visibly landed. */
function CopyButton({
  label,
  hint,
  onCopy,
}: {
  label: string;
  hint: string | undefined;
  onCopy: () => Promise<boolean>;
}) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const id = window.setTimeout(() => setDone(false), 1600);
    return () => window.clearTimeout(id);
  }, [done]);
  return (
    <Hint text={hint}>
      <button
        type="button"
        onClick={() => void onCopy().then((ok) => setDone(ok))}
        className={action}
      >
        {done ? (
          <Check data-testid="copied-tick" className="pop-in size-3.5 text-primary" />
        ) : (
          <Copy className="size-3.5" />
        )}
        {label}
      </button>
    </Hint>
  );
}

function PaperCard({
  paper,
  related,
  content,
}: {
  paper: Publication;
  related: Project | undefined;
  content: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(
      () => {
        toast(t(content, "research.copied"));
        return true;
      },
      () => {
        toast(t(content, "contact.error"));
        return false;
      },
    );
  const abstractId = `abstract-${paper.id}`;

  return (
    <article id={`paper-${paper.id}`} className="tile scroll-mt-28 p-6 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-muted-foreground">
          {[paper.venue, paper.year].filter(Boolean).join(" · ")}
        </p>
        <StatusBadge status={paper.pub_status} content={content} />
      </div>
      <h2 className="mt-4 max-w-3xl text-xl font-medium leading-snug">{paper.title}</h2>
      {paper.authors && <p className="mt-2 text-sm text-muted-foreground">{paper.authors}</p>}

      {paper.abstract && (
        <div className="mt-4">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={abstractId}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"
          >
            {t(content, "research.abstract")}
            <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
          </button>
          <div
            id={abstractId}
            hidden={!open}
            className="fade-up-intro mt-3 max-w-3xl leading-relaxed"
          >
            <RichText value={paper.abstract} />
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <CopyButton
          label={t(content, "research.copy_bibtex")}
          hint={content["hint.copy_bibtex"]}
          onCopy={() => copy(toBibtex(paper))}
        />
        <CopyButton
          label={t(content, "research.copy_citation")}
          hint={content["hint.copy_citation"]}
          onCopy={() => copy(formatCitation(paper))}
        />
        {paper.pdf_url && (
          <Hint text={content["hint.new_tab"]}>
            <a href={paper.pdf_url} target="_blank" rel="noreferrer" className={action}>
              <FileText className="size-3.5" />
              {t(content, "research.pdf")}
            </a>
          </Hint>
        )}
        {paper.url && (
          <Hint text={content["hint.new_tab"]}>
            <a href={paper.url} target="_blank" rel="noreferrer" className={action}>
              {t(content, "research.link")}
              <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
            </a>
          </Hint>
        )}
        {related && (
          <Link
            to="/work/$slug"
            params={{ slug: related.slug }}
            className={cn(action, "border-transparent text-primary hover:bg-primary/10")}
          >
            {t(content, "research.related")}: {related.title} →
          </Link>
        )}
      </div>
    </article>
  );
}

function ResearchPage() {
  const { content, publications, projects } = useSite();
  return (
    <>
      <PageHeader
        title={t(content, "research.page_title")}
        intro={t(content, "research.page_intro")}
      />
      {publications.length === 0 ? (
        <p className="tile p-10 text-center text-muted-foreground">
          {t(content, "research.empty")}
        </p>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {publications.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i * 0.05, 0.2)}>
              <PaperCard
                paper={p}
                related={projects.find((x) => x.id === p.related_project_id)}
                content={content}
              />
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
