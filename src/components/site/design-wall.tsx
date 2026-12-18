import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";

import { stepIndex, type Design } from "@/lib/beyond";
import { focalPosition } from "@/lib/focal";
import { t } from "@/lib/site";
import { cn } from "@/lib/utils";

function lean(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  e.currentTarget.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
  e.currentTarget.style.setProperty("--rx", `${(-y * 9).toFixed(2)}deg`);
}
function settle(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty("--rx");
  e.currentTarget.style.removeProperty("--ry");
}

const meta = (d: Design) =>
  [d.category, d.year ? String(d.year) : null].filter(Boolean).join(" · ");

const round =
  "press flex size-11 items-center justify-center rounded-full border bg-background/90 text-foreground backdrop-blur-md hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-ring";

/** Posters taped to a wall. Each opens a full-screen viewer with arrows, swipe and Esc. */
export function DesignWall({
  designs,
  content,
  initial,
  hidden,
}: {
  designs: Design[];
  content: Record<string, string>;
  /** Preview only: the design to open straight away. */
  initial?: number;
  /** Preview only: ids of designs visitors cannot see, marked on the wall. */
  hidden?: string[];
}) {
  const [open, setOpen] = useState<number | null>(initial ?? null);
  const [dir, setDir] = useState(1);
  const startX = useRef<number | null>(null);
  const current = open === null ? undefined : designs[open];

  const step = (delta: number) => {
    setDir(delta);
    setOpen((i) => (i === null ? i : stepIndex(i, delta, designs.length)));
  };

  return (
    <>
      <ul
        className={cn(
          "columns-2 gap-4 [&>li]:mb-4",
          // Four (or fewer than three) posters sit better as two columns than as a lopsided three.
          designs.length === 4 || designs.length < 3 ? "" : "md:columns-3",
        )}
      >
        {designs.map((d, i) => (
          <li
            key={d.id}
            className="poster-wrap fade-up-intro break-inside-avoid"
            style={{ animationDelay: `${Math.min(i, 8) * 0.06}s` }}
          >
            <button
              type="button"
              data-testid="design-poster"
              aria-label={d.title}
              onClick={() => {
                setDir(1);
                setOpen(i);
              }}
              onPointerMove={lean}
              onPointerLeave={settle}
              className="poster group relative block w-full overflow-hidden rounded-2xl border bg-muted text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <span aria-hidden className="poster-tape" />
              {hidden?.includes(d.id) && (
                <span className="absolute left-2 top-2 z-1 rounded-full border bg-background/90 px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-wider text-foreground">
                  Hidden
                </span>
              )}
              <img
                src={d.image_url}
                alt={d.alt ?? d.title}
                loading={i < 3 ? "eager" : "lazy"}
                style={{ objectPosition: focalPosition(d.image_focus) }}
                className="block min-h-24 w-full object-cover"
              />
              <span className="poster-caption absolute inset-x-0 bottom-0 bg-linear-to-t from-foreground/85 to-transparent px-4 pb-3 pt-8 text-background">
                <span className="block truncate text-sm font-medium">{d.title}</span>
                {meta(d) && (
                  <span className="block truncate font-mono text-[0.625rem] uppercase tracking-wider opacity-80">
                    {meta(d)}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog.Root open={current !== undefined} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="lightbox-in fixed inset-0 z-50 bg-background/92 backdrop-blur-md" />
          {current && open !== null && (
            <Dialog.Content
              data-testid="lightbox"
              aria-label={t(content, "lightbox.label")}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") step(1);
                if (e.key === "ArrowLeft") step(-1);
              }}
              className="lightbox-in fixed inset-0 z-50 flex flex-col outline-hidden md:flex-row"
            >
              <div
                className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center p-4 sm:p-10"
                onPointerDown={(e) => {
                  startX.current = e.clientX;
                }}
                onPointerUp={(e) => {
                  const dx = startX.current === null ? 0 : e.clientX - startX.current;
                  startX.current = null;
                  if (designs.length > 1 && Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
                }}
              >
                <img
                  key={current.id}
                  src={current.image_url}
                  alt={current.alt ?? current.title}
                  draggable={false}
                  style={{ "--dir": dir } as React.CSSProperties}
                  className="lightbox-slide max-h-full max-w-full select-none rounded-xl border object-contain"
                />
                {designs.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label={t(content, "lightbox.prev")}
                      onClick={() => step(-1)}
                      className={`${round} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`}
                    >
                      <ChevronLeft className="size-5" />
                    </button>
                    <button
                      type="button"
                      aria-label={t(content, "lightbox.next")}
                      onClick={() => step(1)}
                      className={`${round} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`}
                    >
                      <ChevronRight className="size-5" />
                    </button>
                  </>
                )}
              </div>
              <aside className="max-h-[42vh] w-full shrink-0 overflow-y-auto border-t bg-card p-6 pr-16 md:max-h-none md:w-80 md:border-l md:border-t-0 md:pr-6 md:pt-20">
                <p data-testid="lightbox-count" className="label-mono">
                  {open + 1} / {designs.length}
                </p>
                <Dialog.Title
                  key={current.id}
                  className="lightbox-slide mt-3 text-2xl font-semibold tracking-tight"
                >
                  {current.title}
                </Dialog.Title>
                {meta(current) && (
                  <p className="mt-1 text-sm text-muted-foreground">{meta(current)}</p>
                )}
                {current.tools.length > 0 && (
                  <div className="mt-5">
                    <p className="label-mono mb-2">{t(content, "designs.tools")}</p>
                    <ul className="flex flex-wrap gap-1.5">
                      {current.tools.map((tool) => (
                        <li
                          key={tool}
                          className="rounded-full border px-2.5 py-1 font-mono text-xs"
                        >
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <Dialog.Description
                  className={
                    current.story
                      ? "mt-5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground"
                      : "sr-only"
                  }
                >
                  {current.story ?? current.title}
                </Dialog.Description>
              </aside>
              <Dialog.Close
                aria-label={t(content, "lightbox.close")}
                className={`${round} absolute right-4 top-4`}
              >
                <X className="size-5" />
              </Dialog.Close>
            </Dialog.Content>
          )}
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
