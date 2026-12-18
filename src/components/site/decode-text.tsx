import { useEffect, useState } from "react";

import { decodeFrame } from "@/lib/extras";

const KEY = "headline-decoded";
const DURATION = 900;

/**
 * Reveals the text once per browser session with a short "decoding" scramble. Skipped on
 * touch devices and for visitors who prefer reduced motion; screen readers get the real text.
 */
export function DecodeText({ text, enabled }: { text: string; enabled: boolean }) {
  const [frame, setFrame] = useState<ReturnType<typeof decodeFrame> | null>(null);

  useEffect(() => {
    if (!enabled || !text) return;
    if (
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    try {
      if (sessionStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = (now - start) / DURATION;
      if (p >= 1) {
        setFrame(null);
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {
          // Storage blocked: the reveal may replay on the next visit to this page.
        }
        return;
      }
      setFrame(decodeFrame(text, p, Math.random));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, enabled]);

  if (!frame) return <>{text}</>;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden data-testid="decoding">
        {frame.done}
        <span className="text-primary">{frame.noise}</span>
        <span className="opacity-0">{frame.rest}</span>
      </span>
    </>
  );
}
