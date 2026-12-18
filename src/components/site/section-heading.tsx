import type { ReactNode } from "react";

/**
 * Section title that ends in the accent full stop of the wordmark, with an optional action
 * on the right. A title that already ends in punctuation is left as written.
 */
export function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
        {!/[.!?…]$/.test(title.trim()) && (
          <span aria-hidden className="text-primary">
            .
          </span>
        )}
      </h2>
      {action}
    </div>
  );
}
