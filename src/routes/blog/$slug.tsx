import { createFileRoute, notFound } from "@tanstack/react-router";

import { PostView } from "@/components/site/post-view";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { adjacentPosts } from "@/lib/beyond";
import { postQuery, postsQuery } from "@/lib/beyond.queries";
import { canonical, pageMeta, siteQuery } from "@/lib/site";

export const Route = createFileRoute("/blog/$slug")({
  staticData: { sitemap: true },
  loader: async ({ context, params }) => {
    const [site, post, posts] = await Promise.all([
      context.queryClient.ensureQueryData(siteQuery),
      context.queryClient.ensureQueryData(postQuery(params.slug)),
      context.queryClient.ensureQueryData(postsQuery),
    ]);
    if (!post) throw notFound();
    return { post, name: site.settings.name, ...adjacentPosts(posts, post.slug) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Portfolio" }, { name: "robots", content: "noindex" }] };
    }
    const { post, name } = loaderData;
    const path = `/blog/${post.slug}`;
    const cover = post.cover_image_url?.startsWith("https://") ? post.cover_image_url : null;
    return {
      meta: [
        ...pageMeta(`${post.title} — ${name}`, post.excerpt ?? post.title, path).map((m) =>
          m.property === "og:type" ? { property: "og:type", content: "article" } : m,
        ),
        { property: "article:published_time", content: post.published_at },
        ...(cover
          ? [
              { property: "og:image", content: cover },
              { name: "twitter:image", content: cover },
            ]
          : []),
      ],
      links: canonical(path),
    };
  },
  component: PostPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function PostPage() {
  const { post, newer, older } = Route.useLoaderData();
  const { content } = useSite();
  return <PostView post={post} newer={newer} older={older} content={content} />;
}
