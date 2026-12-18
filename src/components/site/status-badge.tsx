import { t } from "@/lib/site";
import type { PubStatus } from "@/lib/site.types";
import { cn } from "@/lib/utils";
import { Hint } from "./hint";

export function StatusBadge({
  status,
  content,
}: {
  status: PubStatus;
  content: Record<string, string>;
}) {
  return (
    <Hint text={content[`hint.status.${status}`]}>
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-wider",
          status === "published" && "border-primary/30 bg-primary/10 text-primary",
          status === "accepted" && "text-foreground",
          status === "under_review" && "border-dashed text-muted-foreground",
        )}
      >
        <span
          className={cn(
            "size-1.5 rounded-full",
            status === "published" ? "bg-primary" : "bg-muted-foreground",
          )}
        />
        {t(content, `paper.status.${status}`)}
      </span>
    </Hint>
  );
}
