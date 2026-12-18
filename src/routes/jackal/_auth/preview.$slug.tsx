import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";

import { ProjectView, viewTab } from "@/components/site/project-view";
import { NotFound, RouteError } from "@/components/site/route-states";
import { SiteShell } from "@/components/site/site-shell";
import { useSite } from "@/components/site/use-site";
import { supabase } from "@/lib/supabase/client";
import { t } from "@/lib/site";
import { mapProject } from "@/lib/site.map";

// The public project page for any saved project, drafts included. Drafts are readable only
// because the signed-in admin's database access allows it; visitors never reach this data.
export const Route = createFileRoute("/jackal/_auth/preview/$slug")({
  staticData: { sitemap: false },
  loader: async ({ params }) => {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", params.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw notFound();
    return { project: mapProject(data), published: data.status === "published" };
  },
  component: PreviewPage,
  errorComponent: RouteError,
  notFoundComponent: () => <NotFound />,
});

function PreviewPage() {
  const { project, published } = Route.useLoaderData();
  const { content, publications } = useSite();
  const [quick, setQuick] = useState(false);
  return (
    <SiteShell>
      <p
        role="status"
        className="mt-6 rounded-xl border border-dashed border-primary px-4 py-2.5 text-sm"
      >
        <strong className="font-semibold">Preview.</strong>{" "}
        {published
          ? "This project is published; this is how visitors see it."
          : "This project is a draft. Only you can see this page."}
      </p>
      <ProjectView
        project={project}
        quick={quick}
        content={content}
        papers={publications.filter((p) => p.related_project_id === project.id)}
        viewSwitch={
          <div
            role="group"
            aria-label={t(content, "project.view_label")}
            className="flex gap-0.5 rounded-full border p-1"
          >
            <button type="button" className={viewTab(quick)} onClick={() => setQuick(true)}>
              {t(content, "project.quick_view")}
            </button>
            <button type="button" className={viewTab(!quick)} onClick={() => setQuick(false)}>
              {t(content, "project.deep_dive")}
            </button>
          </div>
        }
      />
    </SiteShell>
  );
}
