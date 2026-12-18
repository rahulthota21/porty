import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NavigationControls } from "@/components/admin/navigation-controls";
import { dockQuery, exploreQuery, nextQuery } from "@/lib/admin";

const { save, refresh } = vi.hoisted(() => ({
  save: vi.fn().mockResolvedValue(undefined),
  refresh: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/lib/admin", async (original) => ({
  ...(await original<typeof import("@/lib/admin")>()),
  saveRow: save,
}));
vi.mock("@/components/admin/use-admin", () => ({
  useRefresh: () => refresh,
  useUnsavedGuard: vi.fn(),
  errorText: () => "Error",
}));
vi.mock("@/components/site/use-site", () => ({
  useSite: () => ({
    projects: [{ title: "HealthATM" }],
    publications: [{ pub_status: "published" }],
    experience: [],
    beyond: { quote: null, designs: 0, posts: 0 },
    settings: { status_text: "Open to projects" },
  }),
}));

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  client.setQueryData(exploreQuery.queryKey, [
    {
      id: "explore-work",
      target: "work",
      label: "Work",
      preview_template: "{projects} projects",
      sort_order: 1,
      visible: true,
      updated_at: "1",
    },
  ]);
  client.setQueryData(nextQuery.queryKey, [
    {
      id: "next-work",
      page: "work",
      first_target: "research",
      second_target: "contact",
      updated_at: "1",
    },
  ]);
  client.setQueryData(dockQuery.queryKey, [
    { id: "settings", dock_enabled: true, updated_at: "1" },
  ]);
  render(
    <QueryClientProvider client={client}>
      <NavigationControls />
    </QueryClientProvider>,
  );
}

describe("Homepage navigation controls", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    save.mockClear();
    refresh.mockClear();
  });
  it("saves the Explore label, template, order and visibility", async () => {
    setup();
    const area = screen.getByRole("region", { name: "Explore tiles" });
    fireEvent.change(within(area).getByLabelText("Label *"), { target: { value: "My work" } });
    fireEvent.change(within(area).getByLabelText("Preview text template"), {
      target: { value: "Latest: {latest_project}" },
    });
    fireEvent.change(within(area).getByLabelText("Order"), { target: { value: "2" } });
    fireEvent.click(within(area).getByRole("switch", { name: "Visible" }));
    fireEvent.click(within(area).getByRole("button", { name: /^Save$/ }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith("explore_tiles", "explore-work", {
        label: "My work",
        preview_template: "Latest: {latest_project}",
        sort_order: 2,
        visible: false,
      }),
    );
    expect(within(area).getByText("Latest: HealthATM")).toBeInTheDocument();
  });
  it("saves floating dock off without changing other site settings", async () => {
    setup();
    const area = screen.getByRole("region", { name: "Floating dock" });
    fireEvent.click(within(area).getByRole("switch", { name: "Show floating dock" }));
    fireEvent.click(within(area).getByRole("button", { name: /^Save$/ }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith("site_settings", "settings", { dock_enabled: false }),
    );
  });
  it("saves next links for just the chosen page", async () => {
    setup();
    const area = screen.getByRole("region", { name: "Where next? links" });
    // The existing Select is keyboard accessible; choose No link for the first destination.
    const first = within(area).getByRole("combobox", { name: "First link" });
    fireEvent.click(first);
    fireEvent.click(screen.getByRole("option", { name: "No link" }));
    fireEvent.click(within(area).getByRole("button", { name: /^Save$/ }));
    await waitFor(() =>
      expect(save).toHaveBeenCalledWith("next_links", "next-work", {
        first_target: "none",
        second_target: "contact",
      }),
    );
  });
});
