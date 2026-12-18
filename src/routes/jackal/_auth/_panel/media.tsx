import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Copy, FileText, Loader2, Search, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { errorText, useRefresh } from "@/components/admin/use-admin";
import { RouteError } from "@/components/site/route-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteMedia, mediaQuery, mediaUrl, uploadMedia } from "@/lib/admin";

export const Route = createFileRoute("/jackal/_auth/_panel/media")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(mediaQuery),
  component: MediaPage,
  errorComponent: RouteError,
});

function size(bytes: number): string {
  return bytes > 1_000_000
    ? `${(bytes / 1_000_000).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1000)} KB`;
}

function MediaPage() {
  const { data: files } = useSuspenseQuery(mediaQuery);
  const refresh = useRefresh();
  const input = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<string | null>(null);

  const upload = useMutation({
    mutationFn: (picked: File[]) => Promise.all(picked.map(uploadMedia)),
    onSuccess: async (urls) => {
      toast.success(urls.length === 1 ? "File uploaded" : `${urls.length} files uploaded`);
      await refresh();
    },
    onError: (e) => toast.error(errorText(e)),
    onSettled: () => {
      if (input.current) input.current.value = "";
    },
  });
  const remove = useMutation({
    mutationFn: deleteMedia,
    onSuccess: async () => {
      toast.success("File deleted");
      await refresh();
    },
    onError: (e) => toast.error(errorText(e)),
  });

  const copy = async (name: string) => {
    try {
      await navigator.clipboard.writeText(mediaUrl(name));
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link.");
    }
  };

  const q = search.trim().toLowerCase();
  const shown = files.filter((f) => !q || f.name.toLowerCase().includes(q));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">Media</h1>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search media"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button disabled={upload.isPending} onClick={() => input.current?.click()}>
          {upload.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Upload className="size-4" />
          )}
          Upload
        </Button>
        <input
          ref={input}
          type="file"
          hidden
          multiple
          aria-label="Choose files to upload"
          accept="image/*,application/pdf"
          onChange={(e) => {
            const picked = [...(e.target.files ?? [])];
            if (picked.length) upload.mutate(picked);
          }}
        />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Images and PDFs, up to 10 MB each.</p>

      {shown.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          {q ? "Nothing matches your search." : "No files yet. Upload your first image."}
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((f) => (
            <li key={f.name} className="tile overflow-hidden">
              <div className="flex aspect-[4/3] items-center justify-center bg-muted">
                {f.type.startsWith("image/") ? (
                  <img
                    src={mediaUrl(f.name)}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                  />
                ) : (
                  <FileText className="size-8 text-muted-foreground" />
                )}
              </div>
              <div className="p-3">
                <p className="truncate text-sm font-medium" title={f.name}>
                  {f.name}
                </p>
                <p className="font-mono text-xs text-muted-foreground">{size(f.size)}</p>
                <div className="mt-2 flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => void copy(f.name)}
                  >
                    <Copy className="size-4" /> Copy link
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-9"
                    aria-label={`Delete ${f.name}`}
                    onClick={() => setToDelete(f.name)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this file?"
        description="Anything on the site that uses it will show a broken image. This cannot be undone."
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
