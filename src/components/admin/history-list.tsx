import { useMutation, useQuery } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { historyQuery, restoreEntry, rowName, TABLE_LABELS, type HistoryEntry } from "@/lib/admin";
import { richToPlain } from "@/lib/rich";
import { ConfirmDialog } from "./confirm-dialog";
import { errorText, useRefresh } from "./use-admin";

const SKIP = new Set(["id", "created_at", "updated_at", "sort_order"]);

function show(v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "string") return richToPlain(v);
  return typeof v === "object" ? JSON.stringify(v) : String(v);
}

/** Earlier versions of one row, one table, or everything; each can be put back. */
export function HistoryList({
  table,
  rowId,
  search = "",
  onRestored,
}: {
  table?: string;
  rowId?: string;
  search?: string;
  onRestored?: () => void;
}) {
  const { data, isPending, error } = useQuery(historyQuery(table, rowId));
  const refresh = useRefresh();
  const [target, setTarget] = useState<HistoryEntry | null>(null);
  const restore = useMutation({
    mutationFn: restoreEntry,
    onSuccess: async () => {
      toast.success("Earlier version restored");
      await refresh();
      onRestored?.();
    },
    onError: (e) => toast.error(errorText(e)),
  });

  if (isPending) return <p className="text-sm text-muted-foreground">Loading history…</p>;
  if (error) return <p className="text-sm text-destructive">{errorText(error)}</p>;
  const q = search.trim().toLowerCase();
  const entries = (data ?? []).filter(
    (e) =>
      !q ||
      rowName(e.old_row).toLowerCase().includes(q) ||
      (TABLE_LABELS[e.table_name] ?? e.table_name).toLowerCase().includes(q),
  );
  if (!entries.length)
    return <p className="text-sm text-muted-foreground">No earlier versions yet.</p>;

  return (
    <>
      <ul className="space-y-2">
        {entries.map((e) => (
          <li key={e.id} className="rounded-xl border p-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{rowName(e.old_row)}</p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted-foreground">
                  <Badge variant={e.operation === "delete" ? "destructive" : "secondary"}>
                    {e.operation === "delete" ? "Deleted" : "Edited"}
                  </Badge>
                  {!table && <span>{TABLE_LABELS[e.table_name] ?? e.table_name}</span>}
                  <time dateTime={e.changed_at}>{new Date(e.changed_at).toLocaleString()}</time>
                </div>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => setTarget(e)}>
                <RotateCcw className="size-4" /> Restore
              </Button>
            </div>
            <details className="mt-2">
              <summary className="cursor-pointer text-xs text-muted-foreground">
                Show this version
              </summary>
              <dl className="mt-2 space-y-1.5 text-xs">
                {Object.entries(e.old_row)
                  .filter(([k]) => !SKIP.has(k))
                  .map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-2">
                      <dt className="font-mono text-muted-foreground">{k}</dt>
                      <dd className="line-clamp-4 whitespace-pre-line break-words">{show(v)}</dd>
                    </div>
                  ))}
              </dl>
            </details>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={target !== null}
        title="Restore this version?"
        description={
          target?.operation === "delete"
            ? "The deleted entry will be brought back as it was."
            : "The current content will be replaced by this earlier version. The current one is kept in history."
        }
        confirmLabel="Restore"
        onCancel={() => setTarget(null)}
        onConfirm={() => {
          if (target) restore.mutate(target);
          setTarget(null);
        }}
      />
    </>
  );
}
