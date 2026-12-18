import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ExternalLink, Eye, ImageOff, ListPlus, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { forwardRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  bulkRows,
  deleteRow,
  insertRows,
  reorder,
  rowsQuery,
  saveOrder,
  saveRow,
  slugify,
  type Row,
  type Section,
} from "@/lib/admin";
import { ConfirmDialog } from "./confirm-dialog";
import { RowEditor, type Editing } from "./row-editor";
import { DragHandle, SortableList } from "./sortable";
import { errorText, useRefresh } from "./use-admin";

const text = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");

function isOn(section: Section, row: Row): boolean {
  return section.visibility === "status" ? row["status"] === "published" : row["visible"] === true;
}

function validateSlug(row: Record<string, unknown>): string | null {
  if (!("slug" in row)) return null;
  const slug = text(row["slug"]);
  return slug === slugify(slug)
    ? null
    : "The address may only use lowercase letters, numbers and dashes.";
}

/** Opens a saved row in its admin-only preview, in a new tab. Unsaved edits are not shown. */
const PreviewLink = forwardRef<
  HTMLAnchorElement,
  {
    kind: NonNullable<Section["preview"]>;
    row: Record<string, unknown>;
    label?: string;
    children: ReactNode;
  }
>(function PreviewLink({ kind, row, label, children, ...rest }, ref) {
  const shared = { ref, target: "_blank", "aria-label": label, ...rest };
  if (kind === "design") {
    return (
      <Link to="/jackal/preview-designs" search={{ open: text(row["id"]) }} {...shared}>
        {children}
      </Link>
    );
  }
  return (
    <Link
      to={kind === "post" ? "/jackal/preview-post/$slug" : "/jackal/preview/$slug"}
      params={{ slug: text(row["slug"]) }}
      {...shared}
    >
      {children}
    </Link>
  );
});

/** Searchable, reorderable list of one content table with create, edit, hide and delete. */
export function SectionPage({ section }: { section: Section }) {
  const qc = useQueryClient();
  const query = rowsQuery(section.table);
  const { data: rows } = useSuspenseQuery(query);
  const refresh = useRefresh();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<(Editing & { key: string }) | null>(null);
  const [toDelete, setToDelete] = useState<Row | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");

  // Sections whose rows belong to a parent (list items → a list) show one parent at a time,
  // so dragging reorders that parent's rows and the order is the rank.
  const parent = section.parent;
  const { data: parents } = useQuery({ ...rowsQuery(parent?.table ?? ""), enabled: !!parent });
  const parentId = parent ? (picked ?? parents?.[0]?.id ?? null) : null;
  const scoped = parent ? rows.filter((r) => r[parent.field] === parentId) : rows;
  const blocked = Boolean(parent && !parentId);

  const onError = async (e: unknown) => {
    toast.error(errorText(e));
    await qc.invalidateQueries({ queryKey: query.queryKey });
  };
  const toggle = useMutation({
    mutationFn: ({ row, on }: { row: Row; on: boolean }) =>
      saveRow(
        section.table,
        row.id,
        section.visibility === "status" ? { status: on ? "published" : "draft" } : { visible: on },
      ),
    onSuccess: async (_d, { on }) => {
      toast.success(
        section.visibility === "status"
          ? on
            ? "Published"
            : "Moved to drafts"
          : on
            ? "Now visible on the site"
            : "Hidden from the site",
      );
      await refresh();
    },
    onError,
  });
  const order = useMutation({
    mutationFn: (changes: { id: string; sort_order: number }[]) =>
      saveOrder(section.table, changes),
    onSuccess: async () => {
      toast.success("Order saved");
      await refresh();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (row: Row) => deleteRow(section.table, row.id),
    onSuccess: async () => {
      toast.success("Deleted. You can restore it from History.");
      await refresh();
    },
    onError,
  });

  const bulk = useMutation({
    mutationFn: (newRows: Record<string, unknown>[]) => insertRows(section.table, newRows),
    onSuccess: async (_d, newRows) => {
      toast.success(`Added ${newRows.length}`);
      setBulkText("");
      setBulkOpen(false);
      await refresh();
    },
    onError,
  });
  const pending =
    section.bulk && parent
      ? bulkRows(
          bulkText,
          section.bulk,
          { ...section.defaults, [parent.field]: parentId },
          scoped.map((r) => text(r[section.bulk ?? ""])),
        )
      : [];
  const missing = section.flagMissing
    ? scoped.filter((r) => !text(r[section.flagMissing ?? ""])).length
    : 0;

  const q = search.trim().toLowerCase();
  const shown = q
    ? scoped.filter((r) =>
        Object.values(r).some((v) => typeof v === "string" && v.toLowerCase().includes(q)),
      )
    : scoped;

  const move = (from: number, to: number) => {
    const next = reorder(scoped, from, to);
    qc.setQueryData(
      query.queryKey,
      parent ? [...rows.filter((r) => r[parent.field] !== parentId), ...next.rows] : next.rows,
    );
    order.mutate(next.changes);
  };

  const create = () =>
    setEditing({
      key: `new-${rows.length}`,
      id: null,
      row: {
        ...section.defaults,
        ...(parent ? { [parent.field]: parentId } : {}),
        sort_order: scoped.length,
      },
    });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">{section.title}</h1>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label={`Search ${section.title.toLowerCase()}`}
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        {section.viewPath && (
          <Button asChild variant="outline">
            <a href={section.viewPath} target="_blank" rel="noreferrer">
              <ExternalLink className="size-4" /> View page
            </a>
          </Button>
        )}
        {section.bulk && (
          <Button variant="outline" disabled={blocked} onClick={() => setBulkOpen((o) => !o)}>
            <ListPlus className="size-4" /> Bulk add
          </Button>
        )}
        <Button onClick={create} disabled={blocked}>
          <Plus className="size-4" /> New {section.singular}
        </Button>
      </div>
      {parent && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium" id="parent-picker">
            Showing {parent.noun}
          </span>
          {parents?.length ? (
            <Select value={parentId ?? ""} onValueChange={setPicked}>
              <SelectTrigger aria-labelledby="parent-picker" className="w-full sm:w-72">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {parents.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {text(p[parent.label]) || "Untitled"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <span className="text-sm text-muted-foreground">
              Create a {parent.noun} first, then add its {section.title.toLowerCase()} here.
            </span>
          )}
        </div>
      )}
      {section.bulk && bulkOpen && !blocked && (
        <div className="mt-4 space-y-3 rounded-2xl border bg-card p-4">
          <label htmlFor="bulk-names" className="text-sm font-medium">
            Paste names, one per line
          </label>
          <Textarea
            id="bulk-names"
            rows={8}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              disabled={!pending.length || bulk.isPending}
              onClick={() => bulk.mutate(pending)}
            >
              Add {pending.length}{" "}
              {pending.length === 1 ? section.singular : `${section.singular}s`}
            </Button>
            <p className="text-xs text-muted-foreground">
              Added after the current last item. Names already in this {parent?.noun ?? "list"} are
              skipped.
            </p>
          </div>
        </div>
      )}
      {missing > 0 && (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <ImageOff className="size-4" /> {missing} without an image
        </p>
      )}
      {q && (
        <p className="mt-3 text-xs text-muted-foreground">Clear the search to drag and reorder.</p>
      )}

      {shown.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          {q ? "Nothing matches your search." : `No ${section.title.toLowerCase()} yet.`}
        </p>
      ) : (
        <SortableList
          items={shown}
          onMove={move}
          disabled={Boolean(q)}
          className="mt-6 space-y-2"
          itemClassName={() => "rounded-2xl border bg-card"}
        >
          {(row, handle) => {
            const on = isOn(section, row);
            const title = text(row[section.titleField]) || "Untitled";
            const sub = section.subtitleFields
              .map((f) => text(row[f]))
              .filter(Boolean)
              .join(" · ");
            return (
              <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-2 p-2 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                <DragHandle handle={handle} disabled={Boolean(q)} />
                <button
                  type="button"
                  onClick={() => setEditing({ key: row.id, id: row.id, row })}
                  className="min-w-0 rounded-md px-1 py-1 text-left focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span className="flex items-center gap-2">
                    {parent && (
                      <span className="font-mono text-xs text-muted-foreground">
                        {scoped.indexOf(row) + 1}
                      </span>
                    )}
                    <span className="truncate font-medium">{title}</span>
                    {section.flagMissing && !text(row[section.flagMissing]) && (
                      <Badge variant="outline">No image</Badge>
                    )}
                    {section.visibility === "status" && (
                      <Badge variant={on ? "default" : "secondary"}>
                        {on ? "Published" : "Draft"}
                      </Badge>
                    )}
                    {section.visibility === "visible" && !on && (
                      <Badge variant="secondary">Hidden</Badge>
                    )}
                  </span>
                  {sub && (
                    <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                      {sub}
                    </span>
                  )}
                </button>
                <div className="col-span-2 flex items-center justify-end gap-1 sm:col-span-1">
                  <Switch
                    checked={on}
                    aria-label={
                      section.visibility === "status"
                        ? `${title}: published`
                        : `${title}: visible on site`
                    }
                    onCheckedChange={(v) => toggle.mutate({ row, on: v })}
                    className="mr-2"
                  />
                  {section.preview && (
                    <Button asChild variant="ghost" size="icon">
                      <PreviewLink kind={section.preview} row={row} label={`Preview ${title}`}>
                        <Eye className="size-4" />
                      </PreviewLink>
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${title}`}
                    onClick={() => setEditing({ key: row.id, id: row.id, row })}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${title}`}
                    onClick={() => setToDelete(row)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            );
          }}
        </SortableList>
      )}

      {editing && (
        <RowEditor
          key={editing.key}
          table={section.table}
          title={editing.id ? `Edit ${section.singular}` : `New ${section.singular}`}
          fields={section.fields}
          editing={editing}
          validate={validateSlug}
          actions={
            section.preview && editing.id ? (
              <Button asChild variant="outline">
                <PreviewLink kind={section.preview} row={{ ...editing.row, id: editing.id }}>
                  <Eye className="size-4" /> Preview
                </PreviewLink>
              </Button>
            ) : undefined
          }
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={toDelete !== null}
        title={`Delete this ${section.singular}?`}
        description={`"${toDelete ? text(toDelete[section.titleField]) : ""}" will be removed from the site. A copy stays in History.`}
        confirmLabel="Delete"
        destructive
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) remove.mutate(toDelete);
          setToDelete(null);
        }}
      />
    </div>
  );
}
