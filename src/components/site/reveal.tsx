import { animate, useReducedMotion, type MotionStyle } from "motion/react";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Subtle fade-up. Content already on screen fades in with CSS, so the server-rendered page
 * is never blank; content further down waits and fades up as it scrolls into view.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  style,
  glow = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  style?: MotionStyle;
  /** Marks the element for the cursor spotlight (see styles.css). */
  glow?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.style.opacity = "0";
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        el.style.opacity = "";
        animate(
          el,
          { opacity: [0, 1], y: [14, 0] },
          { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
        );
      },
      { rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay, reduced]);

  return (
    <div
      ref={ref}
      data-glow={glow ? "" : undefined}
      className={cn("fade-up-intro", className)}
      style={{ ...(style as CSSProperties), animationDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}
