import { queryOptions, useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, MailOpen, Reply, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { errorText, useRefresh } from "@/components/admin/use-admin";
import { RouteError } from "@/components/site/route-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const query = queryOptions({
  queryKey: ["admin", "messages"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  },
});

export const Route = createFileRoute("/jackal/_auth/_panel/messages")({
  staticData: { sitemap: false },
  loader: ({ context }) => context.queryClient.ensureQueryData(query),
  component: MessagesPage,
  errorComponent: RouteError,
});

function MessagesPage() {
  const { data: messages } = useSuspenseQuery(query);
  const refresh = useRefresh();
  const [search, setSearch] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<string | null>(null);

  const mark = useMutation({
    mutationFn: async ({ id, read }: { id: string; read: boolean }) => {
      const { data, error } = await supabase
        .from("messages")
        .update({ is_read: read })
        .eq("id", id)
        .select("id");
      if (error || !data.length) throw new Error(error?.message ?? "Not allowed.");
    },
    onSuccess: refresh,
    onError: (e) => toast.error(errorText(e)),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.from("messages").delete().eq("id", id).select("id");
      if (error || !data.length) throw new Error(error?.message ?? "Not allowed.");
    },
    onSuccess: async () => {
      toast.success("Message deleted");
      await refresh();
    },
    onError: (e) => toast.error(errorText(e)),
  });

  const q = search.trim().toLowerCase();
  const shown = messages.filter(
    (m) =>
      (!unreadOnly || !m.is_read) &&
      (!q ||
        [m.name, m.email, m.company ?? "", m.message].some((v) => v.toLowerCase().includes(q))),
  );
  const unread = messages.filter((m) => !m.is_read).length;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">Messages</h1>
        <div className="flex rounded-full border p-1">
          {[false, true].map((only) => (
            <button
              key={String(only)}
              type="button"
              aria-pressed={unreadOnly === only}
              onClick={() => setUnreadOnly(only)}
              className={cn(
                "rounded-full px-3 py-1 text-sm",
                unreadOnly === only ? "bg-foreground text-background" : "text-muted-foreground",
              )}
            >
              {only ? `Unread (${unread})` : "All"}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search messages"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          {q || unreadOnly ? "No messages match." : "No messages yet."}
        </p>
      ) : (
        <ul className="mt-6 space-y-2">
          {shown.map((m) => {
            const open = openId === m.id;
            return (
              <li key={m.id} className="rounded-2xl border bg-card">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => {
                    setOpenId(open ? null : m.id);
                    if (!open && !m.is_read) mark.mutate({ id: m.id, read: true });
                  }}
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)] gap-x-3 rounded-2xl p-4 text-left focus-visible:outline-2 focus-visible:outline-ring sm:grid-cols-[auto_minmax(0,1fr)_auto]"
                >
                  <span
                    aria-label={m.is_read ? "Read" : "Unread"}
                    className={cn(
                      "mt-2 size-2 rounded-full",
                      m.is_read ? "bg-transparent" : "bg-primary",
                    )}
                  />
                  <span className="min-w-0">
                    <span className={cn("block truncate", !m.is_read && "font-semibold")}>
                      {m.name}
                      {m.company && (
                        <span className="font-normal text-muted-foreground"> · {m.company}</span>
                      )}
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {open ? m.email : m.message}
                    </span>
                  </span>
                  <time
                    dateTime={m.created_at}
                    className="col-start-2 font-mono text-xs text-muted-foreground sm:col-start-3"
                  >
                    {new Date(m.created_at).toLocaleString()}
                  </time>
                </button>
                {open && (
                  <div className="border-t px-4 pb-4 pt-3">
                    <p className="whitespace-pre-line break-words leading-relaxed">{m.message}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button asChild size="sm">
                        <a
                          href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message")}`}
                        >
                          <Reply className="size-4" /> Reply
                        </a>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => mark.mutate({ id: m.id, read: !m.is_read })}
                      >
                        {m.is_read ? <Mail className="size-4" /> : <MailOpen className="size-4" />}
                        Mark as {m.is_read ? "unread" : "read"}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setToDelete(m.id)}>
                        <Trash2 className="size-4" /> Delete
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this message?"
        description="This cannot be undone."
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
