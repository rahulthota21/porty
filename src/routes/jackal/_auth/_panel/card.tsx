import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { RowForm } from "@/components/admin/fields";
import { HistoryList } from "@/components/admin/history-list";
import { errorText, useRefresh, useUnsavedGuard } from "@/components/admin/use-admin";
import { RouteError } from "@/components/site/route-states";
import { Button } from "@/components/ui/button";
import { CARD_FIELDS, cleanRow, missingRequired, rowsQuery, saveRow } from "@/lib/admin";
import { downloadBlob } from "@/lib/download";
import { qrPath, qrSvgFile } from "@/lib/qr";
import { SITE_URL } from "@/lib/site";

const CARD_URL = `${SITE_URL}/card`;

const query = rowsQuery("card_settings", "created_at");

export const Route = createFileRoute("/jackal/_auth/_panel/card")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(query),
  component: CardPage,
  errorComponent: RouteError,
});

function CardPage() {
  const { data } = useSuspenseQuery(query);
  const saved = data[0];
  // Remounts the form with the stored values after each save or restore.
  return <CardForm key={String(saved?.["updated_at"] ?? "new")} saved={saved ?? null} />;
}

function CardForm({ saved }: { saved: Record<string, unknown> | null }) {
  const initial = saved ?? { show_email: true, show_phone: false };
  const [draft, setDraft] = useState<Record<string, unknown>>(initial);
  const refresh = useRefresh();
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  useUnsavedGuard(dirty);
  const id = typeof saved?.["id"] === "string" ? saved["id"] : null;

  const save = useMutation({
    mutationFn: () => saveRow("card_settings", id, cleanRow(draft, CARD_FIELDS)),
    onSuccess: async () => {
      toast.success("Card saved");
      await refresh();
    },
    onError: (e) => toast.error(errorText(e)),
  });

  const submit = () => {
    const missing = missingRequired(draft, CARD_FIELDS);
    if (missing.length) toast.error(`Please fill in: ${missing.join(", ")}`);
    else save.mutate();
  };

  const qrSvg = () =>
    downloadBlob(new Blob([qrSvgFile(CARD_URL)], { type: "image/svg+xml" }), "card-qr.svg");
  const qrPng = () => {
    const { size, path } = qrPath(CARD_URL);
    const scale = Math.floor(1024 / size);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    ctx.scale(scale, scale);
    ctx.fill(new Path2D(path));
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, "card-qr.png");
    }, "image/png");
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="sticky top-14 z-20 -mx-4 flex flex-wrap items-center gap-3 bg-background/90 px-4 py-3 backdrop-blur-md sm:-mx-8 sm:px-8">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">Card</h1>
        {dirty && <span className="text-sm text-muted-foreground">Unsaved changes</span>}
        <Button type="button" variant="ghost" disabled={!dirty} onClick={() => setDraft(initial)}>
          Reset
        </Button>
        <Button type="submit" disabled={!dirty || save.isPending}>
          {save.isPending && <Loader2 className="size-4 animate-spin" />} Save
        </Button>
      </div>
      <div className="mt-4 max-w-2xl">
        <RowForm fields={CARD_FIELDS} row={draft} onChange={setDraft} />
        <section className="mt-10 border-t pt-5">
          <h2 className="label-mono mb-3">QR code</h2>
          <p className="mb-3 text-sm text-muted-foreground">Opens {CARD_URL} when scanned.</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={qrPng}>
              <Download className="size-4" /> Download PNG
            </Button>
            <Button type="button" variant="outline" onClick={qrSvg}>
              <Download className="size-4" /> Download SVG
            </Button>
          </div>
        </section>
        {id && (
          <section className="mt-10 border-t pt-5">
            <h2 className="label-mono mb-3">Version history</h2>
            <HistoryList table="card_settings" rowId={id} />
          </section>
        )}
      </div>
    </form>
  );
}
