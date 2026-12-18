import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  reorder,
  exploreQuery,
  nextQuery,
  dockQuery,
  saveRow,
  type Field,
  type Row,
} from "@/lib/admin";
import { previewText } from "@/lib/navigation";
import { useSite } from "@/components/site/use-site";
import { RowForm } from "./fields";
import { DragHandle, SortableList } from "./sortable";
import { errorText, useRefresh, useUnsavedGuard } from "./use-admin";

const sections = ["work", "research", "experience", "contact", "beyond"];
const destinations = ["none", ...sections, "next_project"].map((value) => ({
  value,
  label:
    value === "none"
      ? "No link"
      : value === "next_project"
        ? "Next published project (wraps to first)"
        : value.charAt(0).toUpperCase() + value.slice(1),
}));
const exploreFields: Field[] = [
  { name: "label", label: "Label", kind: "text", required: true },
  { name: "preview_template", label: "Preview text template", kind: "text" },
  { name: "sort_order", label: "Order", kind: "number" },
  { name: "visible", label: "Visible", kind: "switch" },
];
const nextFields: Field[] = [
  { name: "first_target", label: "First link", kind: "select", options: destinations },
  { name: "second_target", label: "Second link", kind: "select", options: destinations },
];
const dockFields: Field[] = [{ name: "dock_enabled", label: "Show floating dock", kind: "switch" }];

function InlineForm({
  table,
  row,
  fields,
  preview = false,
}: {
  table: string;
  row: Row;
  fields: Field[];
  preview?: boolean;
}) {
  const initial = Object.fromEntries(fields.map((f) => [f.name, row[f.name]]));
  const [draft, setDraft] = useState<Record<string, unknown>>(initial);
  const site = useSite();
  const refresh = useRefresh();
  const dirty = JSON.stringify(initial) !== JSON.stringify(draft);
  useUnsavedGuard(dirty);
  const save = useMutation({
    mutationFn: () => saveRow(table, row.id, draft),
    onSuccess: async () => {
      toast.success("Navigation saved");
      await refresh();
    },
    onError: (e) => toast.error(errorText(e)),
  });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (preview && !String(draft["label"] ?? "").trim()) toast.error("Please enter a label.");
        else save.mutate();
      }}
    >
      <RowForm fields={fields} row={draft} onChange={setDraft} />
      {preview && (
        <p className="mt-3 rounded-lg bg-secondary p-3 text-sm text-muted-foreground">
          <span className="font-medium">Live preview: </span>
          {previewText(String(draft["preview_template"] ?? ""), site)}
        </p>
      )}
      <div className="mt-3 flex justify-end gap-2">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={!dirty}
          onClick={() => setDraft(initial)}
        >
          Reset
        </Button>
        <Button size="sm" disabled={!dirty || save.isPending}>
          Save
        </Button>
      </div>
    </form>
  );
}

export function NavigationControls() {
  const { data: explore } = useSuspenseQuery(exploreQuery);
  const { data: links } = useSuspenseQuery(nextQuery);
  const { data: settings } = useSuspenseQuery(dockQuery);
  const refresh = useRefresh();
  const move = useMutation({
    mutationFn: ({ from, to }: { from: number; to: number }) =>
      Promise.all(
        reorder(explore, from, to).changes.map((change) =>
          saveRow("explore_tiles", change.id, { sort_order: change.sort_order }),
        ),
      ),
    onSuccess: async () => {
      toast.success("Explore order saved");
      await refresh();
    },
    onError: (e) => toast.error(errorText(e)),
  });
  return (
    <div className="mt-16 space-y-12 border-t pt-8">
      <section aria-labelledby="explore-settings-title">
        <h2 id="explore-settings-title" className="text-xl font-semibold">
          Explore tiles
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Four shortcuts below the homepage grid. Drag to reorder, or edit the order number. Only
          published projects and visible papers are counted.
        </p>
        <p className="mt-2 break-words font-mono text-xs leading-6 text-muted-foreground">
          Template fields:{" "}
          {"{projects} · {latest_project} · {papers} · {published} · {company} · {role} · {status}"}
        </p>
        <SortableList
          items={explore}
          disabled={move.isPending}
          onMove={(from, to) => move.mutate({ from, to })}
          className="mt-5 grid gap-4 lg:grid-cols-2"
          itemClassName={() => "tile p-5"}
        >
          {(row, handle) => (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="label-mono">{String(row["target"])}</h3>
                <DragHandle handle={handle} />
              </div>
              <InlineForm
                key={String(row["updated_at"])}
                table="explore_tiles"
                row={row}
                fields={exploreFields}
                preview
              />
            </div>
          )}
        </SortableList>
      </section>
      <section aria-labelledby="dock-settings-title">
        <h2 id="dock-settings-title" className="text-xl font-semibold">
          Floating dock
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Shows after the original navbar area scrolls away and hides when the footer comes into
          view. The existing sticky navbar is unchanged.
        </p>
        <div className="tile mt-4 max-w-xl p-5">
          {settings[0] && (
            <InlineForm
              key={String(settings[0]["updated_at"])}
              table="site_settings"
              row={settings[0]}
              fields={dockFields}
            />
          )}
        </div>
      </section>
      <section aria-labelledby="next-settings-title">
        <h2 id="next-settings-title" className="text-xl font-semibold">
          Where next? links
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose up to two links per page. Duplicate links and links to the current section are
          omitted. On the last case study, the next project wraps to the first; with only one
          project, it links to Work instead.
        </p>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {links.map((row) => (
            <div key={row.id} className="tile p-5">
              <h3 className="label-mono mb-4">
                {row["page"] === "project"
                  ? "Every case study"
                  : row["page"] === "home"
                    ? "Homepage"
                    : String(row["page"])}
              </h3>
              <InlineForm
                key={String(row["updated_at"])}
                table="next_links"
                row={row}
                fields={nextFields}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
