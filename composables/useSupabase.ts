import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://evliqfvfuisimpgcjbli.supabase.co";
const supabaseKey = "sb_publishable_7PkdPKYWDG_uaBiE3JCY_A_kv_ib6oP";

export const supabase = createClient(supabaseUrl, supabaseKey);

export function useSupabase() {
  return supabase;
}
