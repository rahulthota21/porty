import { getRouteApi } from "@tanstack/react-router";

import type { SiteData } from "@/lib/site.types";

const rootApi = getRouteApi("__root__");

/** Everything the site shows, loaded once by the root route from Supabase. */
export function useSite(): SiteData {
  return rootApi.useLoaderData();
}
