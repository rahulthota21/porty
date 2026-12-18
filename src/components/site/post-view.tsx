import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Link2, Linkedin, Twitter } from "lucide-react";
import { useState } from "react";

import { formatPostDate, type Post, type PostSummary } from "@/lib/beyond";
import { SITE_URL, t } from "@/lib/site";
import { Reveal } from "./reveal";
import { RichText } from "./rich-text";

const share =
  "press inline-flex size-10 items-center justify-center rounded-full border text-muted-foreground hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-ring";

function Neighbour({ post, label, back }: { post: PostSummary; label: string; back: boolean }) {
  const Arrow = back ? ArrowLeft : ArrowRight;
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className={`tile tile-lift group flex min-w-0 items-center gap-4 p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring ${back ? "" : "flex-row-reverse text-right sm:col-start-2"}`}
    >
      <Arrow
        aria-hidden
        className={`size-5 shrink-0 text-primary transition-transform duration-200 motion-reduce:transform-none ${back ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"}`}
      />
      <span className="min-w-0">
        <span className="label-mono">{label}</span>
        <span className="mt-1 block truncate font-medium">{post.title}</span>
      </span>
    </Link>
  );
}

/** A whole post as visitors read it: header, cover, body, share buttons and neighbours. */
export function PostView({
  post,
  newer,
  older,
  content,
}: {
  post: Post;
  newer: PostSummary | null;
  older: PostSummary | null;
  content: Record<string, string>;
}) {
  const [copied, setCopied] = useState(false);
  const url = `${SITE_URL}/blog/${post.slug}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="mx-auto max-w-3xl">
      <Reveal className="pb-10 pt-14 sm:pt-20">
        <Link
          to="/blog"
          className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1 motion-reduce:transform-none" />
          {t(content, "blog.back")}
        </Link>
        <p className="label-mono mt-8">
          {formatPostDate(post.published_at)} · {post.minutes} {t(content, "blog.read_time")}
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">{post.title}</h1>
        {post.excerpt && <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>}
        {post.tags.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <li key={tag} className="rounded-full border px-2.5 py-1 font-mono text-xs">
                {tag}
              </li>
            ))}
          </ul>
        )}
      </Reveal>
      {post.cover_image_url && (
        <img
          src={post.cover_image_url}
          alt={post.cover_alt ?? ""}
          fetchPriority="high"
          className="fade-up-intro mb-10 aspect-[16/9] w-full rounded-2xl border bg-muted object-cover"
        />
      )}
      {post.body && <RichText value={post.body} className="text-lg leading-relaxed" />}

      <div className="mt-14 flex flex-wrap items-center gap-2 border-t pt-6">
        <span className="label-mono mr-2">{t(content, "blog.share")}</span>
        <button
          type="button"
          aria-label={t(content, "blog.copy_link")}
          onClick={() => void copy()}
          className={share}
        >
          {copied ? (
            <Check data-testid="copied-tick" className="pop-in size-4 text-primary" />
          ) : (
            <Link2 className="size-4" />
          )}
        </button>
        <a
          href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`}
          target="_blank"
          rel="noreferrer"
          aria-label={t(content, "blog.share_x")}
          className={share}
        >
          <Twitter className="size-4" />
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noreferrer"
          aria-label={t(content, "blog.share_linkedin")}
          className={share}
        >
          <Linkedin className="size-4" />
        </a>
      </div>

      {(newer || older) && (
        <nav className="mt-10 grid gap-3 sm:grid-cols-2">
          {newer && <Neighbour post={newer} label={t(content, "blog.newer")} back />}
          {older && <Neighbour post={older} label={t(content, "blog.older")} back={false} />}
        </nav>
      )}
    </article>
  );
}
