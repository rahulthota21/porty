import { useQueryClient } from "@tanstack/react-query";
import { useBlocker, useRouter } from "@tanstack/react-router";
import { useCallback } from "react";

import { siteQuery } from "@/lib/site";

/** After a write: reload admin lists and the public site data this tab already holds. */
export function useRefresh() {
  const qc = useQueryClient();
  const router = useRouter();
  return useCallback(async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["admin"] }),
      qc.invalidateQueries({ queryKey: ["beyond"] }),
      qc.fetchQuery({ ...siteQuery, staleTime: 0 }).catch(() => undefined),
    ]);
    await router.invalidate();
  }, [qc, router]);
}

/** Asks before leaving the page (in-app navigation, reload or tab close) with unsaved edits. */
export function useUnsavedGuard(dirty: boolean) {
  useBlocker({
    shouldBlockFn: () =>
      dirty && !window.confirm("You have unsaved changes. Leave without saving?"),
    enableBeforeUnload: () => dirty,
  });
}

export function errorText(e: unknown): string {
  const msg = e instanceof Error ? e.message : "";
  if (msg.includes("duplicate key")) return "That value is already used by another entry.";
  return msg || "Something went wrong.";
}
