import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
  it("matches the moved private portal but not its old address", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/jackal/login").at(-1)?.routeId).toBe("/jackal/login");
    expect(router.matchRoutes("/jackal/tiles").at(-1)?.routeId).toBe("/jackal/_auth/_panel/tiles");
    expect(router.matchRoutes("/admin").at(-1)?.routeId).toBe(rootRouteId);
  });
});
