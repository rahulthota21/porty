import { createFileRoute, notFound } from "@tanstack/react-router";

import { PostView } from "@/components/site/post-view";
import { NotFound, RouteError } from "@/components/site/route-states";
import { SiteShell } from "@/components/site/site-shell";
import { useSite } from "@/components/site/use-site";
import { supabase } from "@/lib/supabase/client";
import { readingMinutes } from "@/lib/beyond";

// The public post page for any saved post, drafts included. Drafts are readable only because
// the signed-in admin's database access allows it; visitors never reach this data.
export const Route = createFileRoute("/jackal/_auth/preview-post/$slug")({
  staticData: { sitemap: false },
  loader: async ({ params }) => {
    const { data, error } = await supabase
      .from("posts")
      .select("slug,title,excerpt,cover_image_url,cover_alt,tags,published_at,body,status")
      .eq("slug", params.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw notFound();
    const { status, ...post } = data;
    return {
      post: { ...post, minutes: readingMinutes(post.body) },
      published: status === "published",
    };
  },
  component: PreviewPage,
  errorComponent: RouteError,
  notFoundComponent: () => <NotFound />,
});

function PreviewPage() {
  const { post, published } = Route.useLoaderData();
  const { content } = useSite();
  return (
    <SiteShell>
      <p
        role="status"
        className="mt-6 rounded-xl border border-dashed border-primary px-4 py-2.5 text-sm"
      >
        <strong className="font-semibold">Preview.</strong>{" "}
        {published
          ? "This post is published; this is how visitors see it."
          : "This post is a draft. Only you can see this page."}
      </p>
      <PostView post={post} newer={null} older={null} content={content} />
    </SiteShell>
  );
}
