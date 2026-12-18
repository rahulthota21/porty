import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { HistoryList } from "@/components/admin/history-list";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/jackal/_auth/_panel/history")({
  staticData: { sitemap: false },
  component: HistoryPage,
});

function HistoryPage() {
  const [search, setSearch] = useState("");
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">History</h1>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search history"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        The previous version of everything you edited or deleted, newest first.
      </p>
      <div className="mt-6">
        <HistoryList search={search} />
      </div>
    </div>
  );
}
