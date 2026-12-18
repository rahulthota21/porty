import { Feather } from "lucide-react";

import type { Quote } from "@/lib/beyond";
import { cn } from "@/lib/utils";

/** The featured quote in large type. It stands alone, centered, when the page has nothing else. */
export function QuoteHero({
  quote,
  intro,
  centered,
  footnote,
}: {
  quote: Quote;
  intro?: string;
  centered: boolean;
  footnote?: string;
}) {
  const words = quote.text.split(/\s+/).filter(Boolean);
  return (
    <figure
      data-testid="beyond-quote"
      className={cn(
        "relative isolate",
        centered
          ? "flex min-h-[70vh] flex-col items-center justify-center py-16 text-center"
          : "pb-16 pt-14 sm:pb-24 sm:pt-20",
      )}
    >
      <div
        aria-hidden
        className={cn(
          "quote-aura pointer-events-none absolute -z-10 size-[28rem] max-w-full rounded-full",
          centered ? "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" : "-left-24 -top-10",
        )}
      />
      <Feather aria-hidden className="feather-float mb-6 size-7 text-primary" />
      <blockquote className="max-w-4xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
        <span className="sr-only">{quote.text}</span>
        <span aria-hidden>
          {words.map((word, i) => (
            <span key={i}>
              <span className="quote-word" style={{ animationDelay: `${0.15 + i * 0.09}s` }}>
                {word}
              </span>{" "}
            </span>
          ))}
        </span>
      </blockquote>
      {quote.author && (
        <figcaption className="label-mono mt-6 flex items-center gap-2">
          <span aria-hidden className="h-px w-6 bg-primary" />
          {quote.author}
        </figcaption>
      )}
      {intro && (
        <p
          className="fade-up-intro mt-8 max-w-xl text-lg text-muted-foreground"
          style={{ animationDelay: `${0.3 + words.length * 0.09}s` }}
        >
          {intro}
        </p>
      )}
      {footnote && (
        <p
          className="fade-up-intro mt-8 font-mono text-xs uppercase tracking-widest text-muted-foreground"
          style={{ animationDelay: `${0.4 + words.length * 0.09}s` }}
        >
          {footnote}
        </p>
      )}
    </figure>
  );
}
