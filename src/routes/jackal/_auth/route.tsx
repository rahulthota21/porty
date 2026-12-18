import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { adminStep } from "@/lib/admin";

// Gate for every admin page. The session lives in the browser, so this runs client-side;
// it only decides what to show. The database enforces the same rule on every read and write.
export const Route = createFileRoute("/jackal/_auth")({
  staticData: { sitemap: "exclude-subtree" },
  ssr: false,
  beforeLoad: async () => {
    const step = await adminStep();
    if (step === "in") return;
    // An admin who still owes the 2FA code finishes signing in; anyone else goes home.
    throw redirect({ to: step === "enroll" || step === "verify" ? "/jackal/login" : "/" });
  },
  head: () => ({ meta: [{ title: "Admin" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: () => <Outlet />,
});
