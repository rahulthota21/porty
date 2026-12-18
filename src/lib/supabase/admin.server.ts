import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { keyFetch } from "./key-fetch";

export function supabaseUrl(): string {
  const url: string | undefined = process.env["SUPABASE_URL"] ?? import.meta.env.VITE_SUPABASE_URL;
  if (!url) throw new Error("Missing environment variable: VITE_SUPABASE_URL");
  return url;
}

export function anonKey(): string {
  const key: string | undefined =
    process.env["SUPABASE_ANON_KEY"] ?? import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!key) throw new Error("Missing environment variable: SUPABASE_ANON_KEY");
  return key;
}

let admin: SupabaseClient<Database> | undefined;

// Service-role client: bypasses row-level security. Server only; never import this
// from a component or a route file.
export function adminClient(): SupabaseClient<Database> {
  if (admin) return admin;
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!key) throw new Error("Missing environment variable: SUPABASE_SERVICE_ROLE_KEY");
  admin = createClient<Database>(supabaseUrl(), key, {
    global: { fetch: keyFetch(key) },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return admin;
}
