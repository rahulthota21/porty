import { cn } from "@/lib/utils";

/** Filter chip shared by the designs filter and the favorites groups. */
const chip =
  "press rounded-full border px-3 py-1.5 font-mono text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
export const chipClass = (on: boolean) =>
  cn(
    chip,
    on
      ? "chip-pop border-foreground bg-foreground text-background"
      : "text-muted-foreground hover:text-foreground",
  );
