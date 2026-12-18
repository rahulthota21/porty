import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AdminShell } from "@/components/admin/admin-shell";

export const Route = createFileRoute("/jackal/_auth/_panel")({
  staticData: { sitemap: false },
  component: () => (
    <AdminShell>
      <Outlet />
    </AdminShell>
  ),
});
