import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff, Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { toast } from "sonner";

import { NavigationControls } from "@/components/admin/navigation-controls";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { RowEditor, type Editing } from "@/components/admin/row-editor";
import { DragHandle, SortableList } from "@/components/admin/sortable";
import { errorText, useRefresh } from "@/components/admin/use-admin";
import { TileBody } from "@/components/site/bento";
import { RouteError } from "@/components/site/route-states";
import { useSite } from "@/components/site/use-site";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase/client";
import {
  dockQuery,
  exploreQuery,
  nextQuery,
  deleteRow,
  reorder,
  saveOrder,
  saveRow,
  TILE_FIELDS,
} from "@/lib/admin";
import { mapTile } from "@/lib/site.map";
import { cn } from "@/lib/utils";

const TABLE = "bento_tiles";
const query = queryOptions({
  queryKey: ["admin", TABLE],
  queryFn: async () => {
    const { data, error } = await supabase.from(TABLE).select("*").order("sort_order").order("id");
    if (error) throw new Error(error.message);
    return data;
  },
});

export const Route = createFileRoute("/jackal/_auth/_panel/tiles")({
  staticData: { sitemap: false },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(query),
      context.queryClient.ensureQueryData(exploreQuery),
      context.queryClient.ensureQueryData(nextQuery),
      context.queryClient.ensureQueryData(dockQuery),
    ]),
  component: TilesPage,
  errorComponent: RouteError,
});

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <span className="mr-1 text-sm text-muted-foreground">{label}</span>
      <Button
        variant="outline"
        size="icon"
        className="size-8"
        aria-label={`Decrease ${label.toLowerCase()}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus className="size-4" />
      </Button>
      <span className="w-6 text-center font-mono text-sm" aria-label={`${label} ${value}`}>
        {value}
      </span>
      <Button
        variant="outline"
        size="icon"
        className="size-8"
        aria-label={`Increase ${label.toLowerCase()}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
}

function TilesPage() {
  const qc = useQueryClient();
  const { data: rows } = useSuspenseQuery(query);
  const site = useSite();
  const refresh = useRefresh();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<(Editing & { key: string }) | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const selected = rows.find((r) => r.id === selectedId) ?? null;

  const onError = async (e: unknown) => {
    toast.error(errorText(e));
    await qc.invalidateQueries({ queryKey: query.queryKey });
  };
  const patch = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Record<string, unknown> }) =>
      saveRow(TABLE, id, values),
    onSuccess: async () => {
      toast.success("Tile updated");
      await refresh();
    },
    onError,
  });
  const order = useMutation({
    mutationFn: (changes: { id: string; sort_order: number }[]) => saveOrder(TABLE, changes),
    onSuccess: async () => {
      toast.success("Order saved");
      await refresh();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteRow(TABLE, id),
    onSuccess: async () => {
      toast.success("Tile deleted. You can restore it from History.");
      setSelectedId(null);
      await refresh();
    },
    onError,
  });

  const move = (from: number, to: number) => {
    const next = reorder(rows, from, to);
    qc.setQueryData(query.queryKey, next.rows);
    order.mutate(next.changes);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">Homepage tiles</h1>
        <Button
          onClick={() =>
            setEditing({
              key: `new-${rows.length}`,
              id: null,
              row: {
                type: "custom",
                title: "",
                content: {},
                col_span: 1,
                row_span: 1,
                visible: true,
                sort_order: rows.length,
              },
            })
          }
        >
          <Plus className="size-4" /> New tile
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        This is the homepage grid. Drag a tile by its handle to move it, or select one to resize,
        hide or edit it. On phones the tiles stack in this order.
      </p>

      <div className="sticky top-14 z-20 -mx-4 mt-4 min-h-14 bg-background/90 px-4 py-2 backdrop-blur-md sm:-mx-8 sm:px-8">
        {selected ? (
          <div
            role="toolbar"
            aria-label="Selected tile"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border px-3 py-2"
          >
            <span className="label-mono mr-auto">{selected.title || selected.type}</span>
            <Stepper
              label="Width"
              value={selected.col_span}
              min={1}
              max={4}
              onChange={(v) => patch.mutate({ id: selected.id, values: { col_span: v } })}
            />
            <Stepper
              label="Height"
              value={selected.row_span}
              min={1}
              max={3}
              onChange={(v) => patch.mutate({ id: selected.id, values: { row_span: v } })}
            />
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  patch.mutate({ id: selected.id, values: { visible: !selected.visible } })
                }
              >
                {selected.visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                {selected.visible ? "Hide" : "Show"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing({ key: selected.id, id: selected.id, row: selected })}
              >
                <Pencil className="size-4" /> Edit
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-9"
                aria-label="Delete tile"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed px-3 py-3 text-sm text-muted-foreground">
            Select a tile to change its size or visibility.
          </p>
        )}
      </div>

      <SortableList
        grid
        items={rows}
        onMove={move}
        className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4 md:auto-rows-[minmax(11rem,auto)]"
        itemClassName={(row) =>
          cn(
            "tile relative md:[grid-column:span_var(--cs)] md:[grid-row:span_var(--rs)]",
            !row.visible && "border-dashed",
            row.id === selectedId && "ring-2 ring-primary",
          )
        }
        itemStyle={(row) => ({ "--cs": row.col_span, "--rs": row.row_span }) as CSSProperties}
      >
        {(row, handle) => (
          <>
            <div
              aria-hidden
              inert
              className={cn("pointer-events-none h-full", !row.visible && "opacity-40")}
            >
              <TileBody tile={mapTile(row)} site={site} />
            </div>
            <button
              type="button"
              aria-label={`Select tile: ${row.title || row.type}`}
              aria-pressed={row.id === selectedId}
              onClick={() => setSelectedId(row.id === selectedId ? null : row.id)}
              className="absolute inset-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-ring"
            />
            <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full border bg-background/95 pl-2.5 font-mono text-xs text-muted-foreground">
              {!row.visible && <span>Hidden ·</span>}
              <span>
                {row.col_span}×{row.row_span}
              </span>
              <DragHandle handle={handle} />
            </div>
          </>
        )}
      </SortableList>

      <NavigationControls />

      {editing && (
        <RowEditor
          key={editing.key}
          table={TABLE}
          title={editing.id ? "Edit tile" : "New tile"}
          fields={TILE_FIELDS}
          editing={editing}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this tile?"
        description="It will be removed from the homepage. A copy stays in History."
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (selected) remove.mutate(selected.id);
          setConfirmDelete(false);
        }}
      />
    </div>
  );
}
