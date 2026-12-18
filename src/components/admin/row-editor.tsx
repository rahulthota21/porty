import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cleanRow, missingRequired, saveRow, type Field } from "@/lib/admin";
import { ConfirmDialog } from "./confirm-dialog";
import { RowForm } from "./fields";
import { HistoryList } from "./history-list";
import { errorText, useRefresh, useUnsavedGuard } from "./use-admin";

export type Editing = { id: string | null; row: Record<string, unknown> };

/** Side panel that creates or edits one row. Mount it with a key per row. */
export function RowEditor({
  table,
  title,
  fields,
  editing,
  validate,
  actions,
  onClose,
}: {
  table: string;
  title: string;
  fields: Field[];
  editing: Editing;
  validate?: (row: Record<string, unknown>) => string | null;
  actions?: ReactNode;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(editing.row);
  const [confirmClose, setConfirmClose] = useState(false);
  const refresh = useRefresh();
  const dirty = JSON.stringify(draft) !== JSON.stringify(editing.row);
  useUnsavedGuard(dirty);

  const save = useMutation({
    mutationFn: () => saveRow(table, editing.id, cleanRow(draft, fields)),
    onSuccess: async () => {
      toast.success("Saved");
      await refresh();
      onClose();
    },
    onError: (e) => toast.error(errorText(e)),
  });

  const submit = () => {
    const missing = missingRequired(draft, fields);
    const problem = missing.length
      ? `Please fill in: ${missing.join(", ")}`
      : (validate?.(draft) ?? null);
    if (problem) toast.error(problem);
    else save.mutate();
  };

  return (
    <Sheet open onOpenChange={(open) => !open && (dirty ? setConfirmClose(true) : onClose())}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-2xl">
        <SheetHeader className="border-b px-5 py-4 text-left">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>
            {dirty ? "You have unsaved changes." : "Changes go live when you save."}
          </SheetDescription>
        </SheetHeader>
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <RowForm fields={fields} row={draft} onChange={setDraft} />
            {editing.id && (
              <section className="mt-8 border-t pt-5">
                <h3 className="label-mono mb-3">Version history</h3>
                <HistoryList table={table} rowId={editing.id} onRestored={onClose} />
              </section>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 border-t px-5 py-3">
            <div className="mr-auto">{actions}</div>
            <Button
              type="button"
              variant="ghost"
              onClick={() => (dirty ? setConfirmClose(true) : onClose())}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!dirty || save.isPending}>
              {save.isPending && <Loader2 className="size-4 animate-spin" />}
              Save
            </Button>
          </div>
        </form>
      </SheetContent>
      <ConfirmDialog
        open={confirmClose}
        title="Discard unsaved changes?"
        description="Your edits to this entry have not been saved."
        confirmLabel="Discard"
        destructive
        onCancel={() => setConfirmClose(false)}
        onConfirm={onClose}
      />
    </Sheet>
  );
}
