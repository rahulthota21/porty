import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { QuoteHero } from "@/components/site/beyond-quote";
import { DesignWall } from "@/components/site/design-wall";
import { Favorites, SeeAll } from "@/components/site/fav-lists";
import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { SectionHeading } from "@/components/site/section-heading";
import { SocialLinks } from "@/components/site/social-links";
import { useSite } from "@/components/site/use-site";
import { PostCard } from "@/components/site/writing";
import { beyondLayout, type BeyondData, type BeyondSection } from "@/lib/beyond";
import { beyondQuery } from "@/lib/beyond.queries";
import { canonical, pageMeta, pageTitle, siteQuery, t } from "@/lib/site";

export const Route = createFileRoute("/beyond/")({
  staticData: { sitemap: true },
  loader: async ({ context }) => {
    const [site] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(beyondQuery),
    ]);
    return site;
  },
  head: ({ loaderData }) => ({
    meta: pageMeta(
      pageTitle(loaderData, "beyond.page_title"),
      loaderData
        ? t(loaderData.content, "beyond.page_intro") || (loaderData.beyond.quote ?? "")
        : "",
      "/beyond",
    ),
    links: canonical("/beyond"),
  }),
  component: BeyondPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Section({
  section,
  data,
  content,
}: {
  section: BeyondSection;
  data: BeyondData;
  content: Record<string, string>;
}) {
  const all = t(content, "beyond.see_all");
  switch (section.key) {
    case "quote":
      return data.quote ? (
        <QuoteHero quote={data.quote} intro={t(content, "beyond.page_intro")} centered={false} />
      ) : null;
    case "designs":
      return (
        <Reveal>
          <section data-testid="beyond-designs" className="py-12 sm:py-16">
            <SectionHeading
              title={section.title}
              action={
                <SeeAll to="/beyond/designs">
                  {all} · {data.designsTotal}
                </SeeAll>
              }
            />
            <DesignWall designs={data.designs} content={content} />
          </section>
        </Reveal>
      );
    case "favorites":
      return (
        <Reveal>
          <section data-testid="beyond-favorites" className="py-12 sm:py-16">
            <SectionHeading title={section.title} />
            <Favorites groups={data.groups} content={content} />
          </section>
        </Reveal>
      );
    case "writing":
      return (
        <Reveal>
          <section data-testid="beyond-writing" className="py-12 sm:py-16">
            <SectionHeading
              title={section.title}
              action={
                <SeeAll to="/blog">
                  {all} · {data.postsTotal}
                </SeeAll>
              }
            />
            <div className="grid gap-4 md:grid-cols-3">
              {data.posts.map((post) => (
                <PostCard key={post.slug} post={post} content={content} />
              ))}
            </div>
          </section>
        </Reveal>
      );
    case "elsewhere":
      return (
        <Reveal>
          <section data-testid="beyond-elsewhere" className="py-12 sm:py-16">
            <SectionHeading title={section.title} />
            <SocialLinks links={data.social} />
          </section>
        </Reveal>
      );
  }
}

function BeyondPage() {
  const { content } = useSite();
  const { data } = useSuspenseQuery(beyondQuery);
  const { sections, onlyQuote } = beyondLayout(data);
  const title = t(content, "beyond.page_title");

  if (onlyQuote) {
    return data.quote ? (
      <>
        <h1 className="sr-only">{title}</h1>
        <QuoteHero quote={data.quote} centered footnote={t(content, "beyond.more_soon")} />
      </>
    ) : (
      <>
        <PageHeader title={title} intro={t(content, "beyond.page_intro")} />
        <p className="tile p-10 text-center text-muted-foreground">
          {t(content, "common.coming_soon")}
        </p>
      </>
    );
  }

  const hasQuote = sections.some((s) => s.key === "quote");
  return (
    <>
      {hasQuote ? (
        <h1 className="sr-only">{title}</h1>
      ) : (
        <PageHeader title={title} intro={t(content, "beyond.page_intro")} />
      )}
      {sections.map((s) => (
        <Section key={s.key} section={s} data={data} content={content} />
      ))}
    </>
  );
}
