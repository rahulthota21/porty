import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

import { splitNumber } from "@/lib/site";

/** Counts the number inside a value up from zero the first time it scrolls into view. */
export function CountUp({ value, suffix }: { value: string; suffix: string | null }) {
  const { prefix, number, decimals, rest } = splitNumber(value);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || number === null || !inView || reduced) return;
    const controls = animate(0, number, {
      duration: 1.2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = v.toFixed(decimals);
      },
    });
    return () => controls.stop();
  }, [number, decimals, inView, reduced]);

  return (
    <span className="tabular-nums">
      {prefix}
      <span ref={ref}>{number === null ? "" : number.toFixed(decimals)}</span>
      {rest}
      {suffix}
    </span>
  );
}
