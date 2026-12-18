import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { keyFetch } from "./key-fetch";

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const key: string | undefined = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env and fill them in.",
  );
}

// Browser client: signs the portal user in and keeps the session in this browser.
// It only ever holds the publishable key, so row-level security decides what it can do.
export const supabase = createClient<Database>(url, key, {
  global: { fetch: keyFetch(key) },
  auth: { persistSession: true, autoRefreshToken: true },
});
