import { createFileRoute, notFound } from "@tanstack/react-router";

import { SectionPage } from "@/components/admin/section-page";
import { NotFound, RouteError } from "@/components/site/route-states";
import { rowsQuery, sectionByKey } from "@/lib/admin";

export const Route = createFileRoute("/jackal/_auth/_panel/$section")({
  staticData: { sitemap: false },
  loader: async ({ context, params }) => {
    const section = sectionByKey(params.section);
    if (!section) throw notFound();
    await context.queryClient.ensureQueryData(rowsQuery(section.table));
  },
  component: Page,
  errorComponent: RouteError,
  notFoundComponent: () => <NotFound />,
});

function Page() {
  const { section: key } = Route.useParams();
  const section = sectionByKey(key);
  if (!section) return <NotFound />;
  return <SectionPage key={section.key} section={section} />;
}
