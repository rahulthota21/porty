import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { PostCard } from "@/components/site/writing";
import { postsQuery } from "@/lib/beyond.queries";
import { canonical, pageMeta, pageTitle, siteQuery, t } from "@/lib/site";

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  loader: async ({ context }) => {
    const [site] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(postsQuery),
    ]);
    return site;
  },
  head: ({ loaderData }) => ({
    meta: pageMeta(
      pageTitle(loaderData, "blog.page_title"),
      loaderData ? t(loaderData.content, "blog.page_intro") : "",
      "/blog",
    ),
    links: canonical("/blog"),
  }),
  component: BlogPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function BlogPage() {
  const { content } = useSite();
  const { data: posts } = useSuspenseQuery(postsQuery);
  return (
    <>
      <PageHeader title={t(content, "blog.page_title")} intro={t(content, "blog.page_intro")} />
      {posts.length === 0 ? (
        <p className="tile p-10 text-center text-muted-foreground">
          {t(content, "common.coming_soon")}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <Reveal key={post.slug} delay={(i % 3) * 0.06}>
              <PostCard post={post} content={content} />
            </Reveal>
          ))}
        </div>
      )}
    </>
  );
}
