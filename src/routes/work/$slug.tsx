import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { ProjectView, viewTab } from "@/components/site/project-view";
import { ProjectNotFound, RouteError } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { canonical, pageMeta, siteQuery, t } from "@/lib/site";

export const Route = createFileRoute("/work/$slug")({
  staticData: { sitemap: true },
  // "quick" shows only summary, results and links; anything else is the full deep dive.
  validateSearch: z.object({ view: z.string().optional() }),
  loader: async ({ context, params }) => {
    const site = await context.queryClient.ensureQueryData(siteQuery);
    const project = site.projects.find((p) => p.slug === params.slug);
    if (!project) throw notFound();
    return { project, name: site.settings.name };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Portfolio" }, { name: "robots", content: "noindex" }] };
    }
    const { project, name } = loaderData;
    const cover = project.cover_image_url?.startsWith("https://") ? project.cover_image_url : null;
    return {
      meta: [
        ...pageMeta(
          project.seo_title ?? `${project.title} — ${name}`,
          project.seo_description ?? project.summary ?? "",
          `/work/${project.slug}`,
        ),
        ...(cover
          ? [
              { property: "og:image", content: cover },
              { name: "twitter:image", content: cover },
            ]
          : []),
      ],
      links: canonical(`/work/${project.slug}`),
    };
  },
  component: ProjectPage,
  errorComponent: RouteError,
  notFoundComponent: ProjectNotFound,
});

function ProjectPage() {
  const { project } = Route.useLoaderData();
  const { view } = Route.useSearch();
  const { content, publications, projects } = useSite();
  const quick = view === "quick";
  const index = projects.findIndex((p) => p.id === project.id);

  return (
    <ProjectView
      project={project}
      quick={quick}
      content={content}
      papers={publications.filter((p) => p.related_project_id === project.id)}
      previous={index > 0 ? projects[index - 1] : undefined}
      viewSwitch={
        <nav
          aria-label={t(content, "project.view_label")}
          className="flex gap-0.5 rounded-full border p-1"
        >
          <Link
            from={Route.fullPath}
            to="."
            search={{ view: "quick" }}
            replace
            resetScroll={false}
            aria-current={quick ? "true" : undefined}
            className={viewTab(quick)}
          >
            {t(content, "project.quick_view")}
          </Link>
          <Link
            from={Route.fullPath}
            to="."
            search={{}}
            replace
            resetScroll={false}
            aria-current={quick ? undefined : "true"}
            className={viewTab(!quick)}
          >
            {t(content, "project.deep_dive")}
          </Link>
        </nav>
      }
    />
  );
}
