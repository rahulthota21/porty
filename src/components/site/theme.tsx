import { Moon, Sun } from "lucide-react";
import { useEffect, useState, type ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export function toggleTheme() {
  const dark = !document.documentElement.classList.contains("dark");
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
}

/** Keeps following the system setting until the visitor picks a theme. */
export function useSystemTheme() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("theme");
      } catch {
        saved = null;
      }
      if (!saved) document.documentElement.classList.toggle("dark", mq.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
}

export function ThemeToggle({
  label,
  className,
  onClick,
  ...rest
}: { label: string } & ComponentProps<"button">) {
  // Bumped on each switch so the icon replays its small turn.
  const [turns, setTurns] = useState(0);
  return (
    <button
      type="button"
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        toggleTheme();
        setTurns((n) => n + 1);
      }}
      aria-label={label}
      className={cn(
        "press inline-flex size-9 items-center justify-center rounded-full border text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <span key={turns} className={turns ? "spin-in" : undefined}>
        <Sun className="size-4 dark:hidden" />
        <Moon className="hidden size-4 dark:block" />
      </span>
    </button>
  );
}
