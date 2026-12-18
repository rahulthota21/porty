import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { DesignWall } from "@/components/site/design-wall";
import { PageHeader } from "@/components/site/page-header";
import { NotFound, RouteError } from "@/components/site/route-states";
import { SiteShell } from "@/components/site/site-shell";
import { useSite } from "@/components/site/use-site";
import { supabase } from "@/lib/supabase/client";
import { t } from "@/lib/site";

// The designs wall with every saved design, hidden ones included and marked. Hidden designs
// are readable only because the signed-in admin's database access allows it.
export const Route = createFileRoute("/jackal/_auth/preview-designs")({
  staticData: { sitemap: false },
  validateSearch: z.object({ open: z.string().optional() }),
  loader: async () => {
    const { data, error } = await supabase
      .from("designs")
      .select("id,title,image_url,image_focus,alt,category,year,tools,story,visible")
      .order("sort_order")
      .order("id");
    if (error) throw new Error(error.message);
    const designs = data.flatMap(({ visible: _v, image_url, ...d }) =>
      image_url ? [{ ...d, image_url }] : [],
    );
    return {
      designs,
      hidden: data.filter((d) => !d.visible).map((d) => d.id),
      noImage: data.length - designs.length,
    };
  },
  component: PreviewPage,
  errorComponent: RouteError,
  notFoundComponent: () => <NotFound />,
});

function PreviewPage() {
  const { designs, hidden, noImage } = Route.useLoaderData();
  const { open } = Route.useSearch();
  const { content } = useSite();
  const index = designs.findIndex((d) => d.id === open);
  return (
    <SiteShell>
      <p
        role="status"
        className="mt-6 rounded-xl border border-dashed border-primary px-4 py-2.5 text-sm"
      >
        <strong className="font-semibold">Preview.</strong> Only you can see this page.{" "}
        {hidden.length
          ? `${hidden.length} hidden design${hidden.length === 1 ? " is" : "s are"} included and marked.`
          : "Every design here is visible to visitors."}
        {noImage > 0 && ` ${noImage} without an image ${noImage === 1 ? "is" : "are"} left out.`}
      </p>
      <PageHeader
        title={t(content, "designs.page_title")}
        intro={t(content, "designs.page_intro")}
      />
      <DesignWall
        key={open ?? "wall"}
        designs={designs}
        content={content}
        hidden={hidden}
        {...(index >= 0 ? { initial: index } : {})}
      />
    </SiteShell>
  );
}
