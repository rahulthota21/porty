import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { errorText, useRefresh, useUnsavedGuard } from "@/components/admin/use-admin";
import { RouteError } from "@/components/site/route-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { rowsQuery, saveRow } from "@/lib/admin";

const query = rowsQuery("content_blocks", "key");

export const Route = createFileRoute("/jackal/_auth/_panel/texts")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(query),
  component: TextsPage,
  errorComponent: RouteError,
});

function TextsPage() {
  const { data: rows } = useSuspenseQuery(query);
  const refresh = useRefresh();
  const [search, setSearch] = useState("");
  const [edits, setEdits] = useState<Record<string, string>>({});

  const stored = (id: string) => String(rows.find((r) => r.id === id)?.["value"] ?? "");
  const dirtyIds = Object.keys(edits).filter((id) => edits[id] !== stored(id));
  useUnsavedGuard(dirtyIds.length > 0);

  const save = useMutation({
    mutationFn: (ids: string[]) =>
      Promise.all(ids.map((id) => saveRow("content_blocks", id, { value: edits[id] ?? "" }))),
    onSuccess: async (_d, ids) => {
      toast.success(ids.length === 1 ? "Text saved" : `${ids.length} texts saved`);
      await refresh();
      setEdits((prev) =>
        Object.fromEntries(Object.entries(prev).filter(([id]) => !ids.includes(id))),
      );
    },
    onError: (e) => toast.error(errorText(e)),
  });

  const q = search.trim().toLowerCase();
  const shown = rows.filter((r) => {
    const value = edits[r.id] ?? String(r["value"] ?? "");
    return !q || String(r["key"]).toLowerCase().includes(q) || value.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="sticky top-14 z-20 -mx-4 flex flex-wrap items-center gap-3 bg-background/90 px-4 py-3 backdrop-blur-md sm:-mx-8 sm:px-8">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">Texts</h1>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search texts"
            placeholder="Search by name or wording"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button disabled={!dirtyIds.length || save.isPending} onClick={() => save.mutate(dirtyIds)}>
          {save.isPending && <Loader2 className="size-4 animate-spin" />}
          Save all{dirtyIds.length ? ` (${dirtyIds.length})` : ""}
        </Button>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Every label, button and heading on the site. Edit the wording in place.
      </p>

      {shown.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          Nothing matches your search.
        </p>
      ) : (
        <ul className="mt-5 divide-y rounded-2xl border">
          {shown.map((r) => {
            const key = String(r["key"]);
            const value = edits[r.id] ?? String(r["value"] ?? "");
            const dirty = dirtyIds.includes(r.id);
            return (
              <li
                key={r.id}
                className="grid gap-2 p-3 sm:grid-cols-[14rem_minmax(0,1fr)_auto] sm:items-start"
              >
                <label
                  htmlFor={`text-${r.id}`}
                  className="break-all pt-2 font-mono text-xs text-muted-foreground"
                >
                  {key}
                </label>
                <Textarea
                  id={`text-${r.id}`}
                  rows={value.length > 70 ? 3 : 1}
                  value={value}
                  onChange={(e) => setEdits((prev) => ({ ...prev, [r.id]: e.target.value }))}
                  className="min-h-10"
                />
                <div className="flex gap-1 sm:w-36 sm:justify-end">
                  {dirty && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setEdits((prev) => {
                            const { [r.id]: _drop, ...rest } = prev;
                            return rest;
                          })
                        }
                      >
                        Undo
                      </Button>
                      <Button
                        size="sm"
                        aria-label={`Save ${key}`}
                        disabled={save.isPending}
                        onClick={() => save.mutate([r.id])}
                      >
                        Save
                      </Button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
