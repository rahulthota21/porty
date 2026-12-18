import { createFileRoute, Link } from "@tanstack/react-router";

import { Explore } from "@/components/site/section-navigation";
import { Bento } from "@/components/site/bento";
import { ProjectCard } from "@/components/site/project-card";
import { Services, Testimonials } from "@/components/site/home-sections";
import { Reveal } from "@/components/site/reveal";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { canonical, pageMeta, siteQuery, t } from "@/lib/site";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => {
    const s = loaderData?.settings;
    const og = s?.og_image_url?.startsWith("https://") ? s.og_image_url : null;
    return {
      meta: [
        ...pageMeta(s?.seo_title ?? s?.name ?? "Portfolio", s?.seo_description ?? "", "/"),
        ...(og
          ? [
              { property: "og:image", content: og },
              { name: "twitter:image", content: og },
            ]
          : []),
      ],
      links: canonical("/"),
    };
  },
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Index() {
  const site = useSite();
  const { content } = site;
  const featured = site.projects.filter((p) => p.featured);

  return (
    <>
      <Bento site={site} />
      <Explore />

      <section id="work" className="scroll-mt-28 pt-24">
        <Reveal className="flex items-baseline justify-between gap-4 pb-8">
          <h2 className="text-2xl font-semibold sm:text-3xl">{t(content, "work.title")}</h2>
          <Link
            to="/work"
            className="group text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            {t(content, "work.view_all")}{" "}
            <span className="inline-block transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none">
              →
            </span>
          </Link>
        </Reveal>
        {featured.length === 0 ? (
          <p className="tile p-10 text-center text-muted-foreground">{t(content, "work.empty")}</p>
        ) : (
          <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={(i % 2) * 0.08}>
                <ProjectCard project={p} viewLabel={t(content, "work.view_pill")} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <Services />
      <Testimonials />
    </>
  );
}
