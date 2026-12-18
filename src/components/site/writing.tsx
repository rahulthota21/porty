import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { formatPostDate, type PostSummary } from "@/lib/beyond";
import { t } from "@/lib/site";

/** A post in a list: cover that eases closer on hover, date, title, excerpt and tags. */
export function PostCard({
  post,
  content,
}: {
  post: PostSummary;
  content: Record<string, string>;
}) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      data-glow=""
      suppressHydrationWarning
      className="tile tile-lift group flex h-full min-w-0 flex-col overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      {post.cover_image_url && (
        <span className="block aspect-[16/9] overflow-hidden border-b bg-muted">
          <img
            src={post.cover_image_url}
            alt={post.cover_alt ?? ""}
            loading="lazy"
            className="cover-zoom size-full object-cover"
          />
        </span>
      )}
      <span className="flex flex-1 flex-col p-5">
        <span className="label-mono">
          {formatPostDate(post.published_at)} · {post.minutes} {t(content, "blog.read_time")}
        </span>
        <span className="mt-3 flex items-start justify-between gap-3">
          <span className="text-lg font-medium leading-snug">{post.title}</span>
          <ArrowUpRight
            aria-hidden
            className="mt-1 size-4 shrink-0 text-primary transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
          />
        </span>
        {post.excerpt && (
          <span className="mt-2 line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</span>
        )}
        {post.tags.length > 0 && (
          <span className="mt-auto flex flex-wrap gap-1.5 pt-4">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-wider text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </span>
        )}
      </span>
    </Link>
  );
}
