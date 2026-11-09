import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (_client) return _client;

  let url = process.env.SUPABASE_URL || process.env.NUXT_PUBLIC_SUPABASE_URL;
  let key = process.env.SUPABASE_KEY || process.env.NUXT_PUBLIC_SUPABASE_KEY;

  try {
    const config = useRuntimeConfig();
    if (config?.public?.supabaseUrl) url = config.public.supabaseUrl as string;
    if (config?.public?.supabaseKey) key = config.public.supabaseKey as string;
  } catch {
    // Outside Nuxt application context, process.env fallback is used
  }

  if (!url || !key) {
    console.warn("Supabase URL or Key is missing. Please check your .env file or environment variables.");
  }

  _client = createClient(url || "", key || "");
  return _client;
}

export function useSupabase(): SupabaseClient {
  return getSupabaseClient();
}

export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    const client = getSupabaseClient();
    const value = Reflect.get(client, prop, receiver);
    if (typeof value === "function") {
      return value.bind(client);
    }
    return value;
  }
});
