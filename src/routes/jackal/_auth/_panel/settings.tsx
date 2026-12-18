import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { RowForm } from "@/components/admin/fields";
import { HistoryList } from "@/components/admin/history-list";
import { errorText, useRefresh, useUnsavedGuard } from "@/components/admin/use-admin";
import { RouteError } from "@/components/site/route-states";
import { Button } from "@/components/ui/button";
import { cleanRow, missingRequired, rowsQuery, saveRow, SETTINGS_FIELDS } from "@/lib/admin";
import { safeHex } from "@/lib/site";

const query = rowsQuery("site_settings", "created_at");

export const Route = createFileRoute("/jackal/_auth/_panel/settings")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(query),
  component: SettingsPage,
  errorComponent: RouteError,
});

function SettingsPage() {
  const { data } = useSuspenseQuery(query);
  const saved = data[0];
  // Remounts the form with the stored values after each save or restore.
  return <SettingsForm key={String(saved?.["updated_at"] ?? "new")} saved={saved ?? null} />;
}

function SettingsForm({ saved }: { saved: Record<string, unknown> | null }) {
  const initial = saved ?? { name: "", accent_color: "#0F766E", status_available: true };
  const [draft, setDraft] = useState<Record<string, unknown>>(initial);
  const refresh = useRefresh();
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useUnsavedGuard(dirty);
  const id = typeof saved?.["id"] === "string" ? saved["id"] : null;

  const save = useMutation({
    mutationFn: () => saveRow("site_settings", id, cleanRow(draft, SETTINGS_FIELDS)),
    onSuccess: async () => {
      toast.success("Settings saved");
      await refresh();
    },
    onError: (e) => toast.error(errorText(e)),
  });

  const submit = () => {
    const missing = missingRequired(draft, SETTINGS_FIELDS);
    const color = draft["accent_color"];
    if (missing.length) toast.error(`Please fill in: ${missing.join(", ")}`);
    else if (typeof color !== "string" || safeHex(color, "") !== color)
      toast.error("The accent color must look like #0F766E.");
    else save.mutate();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="sticky top-14 z-20 -mx-4 flex flex-wrap items-center gap-3 bg-background/90 px-4 py-3 backdrop-blur-md sm:-mx-8 sm:px-8">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">Site settings</h1>
        {dirty && <span className="text-sm text-muted-foreground">Unsaved changes</span>}
        <Button type="button" variant="ghost" disabled={!dirty} onClick={() => setDraft(initial)}>
          Reset
        </Button>
        <Button type="submit" disabled={!dirty || save.isPending}>
          {save.isPending && <Loader2 className="size-4 animate-spin" />} Save
        </Button>
      </div>
      <div className="mt-4 max-w-2xl">
        <RowForm fields={SETTINGS_FIELDS} row={draft} onChange={setDraft} />
        {id && (
          <section className="mt-10 border-t pt-5">
            <h2 className="label-mono mb-3">Version history</h2>
            <HistoryList table="site_settings" rowId={id} />
          </section>
        )}
      </div>
    </form>
  );
}
