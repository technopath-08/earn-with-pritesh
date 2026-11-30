// ==========================================================================
// Earn With Pritesh — Shared Supabase Client Configuration
// ==========================================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

/**
 * Replace these placeholders with your Supabase Project URL and Anon Public Key
 * from: Supabase Dashboard -> Project Settings -> API
 */
export const SUPABASE_CONFIG = {
  url: "https://oajgoctnhupfiuejqamk.supabase.co",
  anonKey: "sb_publishable_jeAPNF49yTKKzTwwLSDMig_Bt115M4L",
};

/**
 * Verify that real Supabase credentials have been configured.
 * Accepts both modern `sb_publishable_...` keys and legacy `eyJ...` anon keys.
 */
export function isSupabaseConfigured() {
  const url = String(SUPABASE_CONFIG.url || "").trim();
  const key = String(SUPABASE_CONFIG.anonKey || "").trim();
  return (
    url.startsWith("https://") &&
    !url.includes("YOUR_") &&
    !/\/rest\/v1\/?$/i.test(url) &&
    key.length > 0 &&
    !key.includes("YOUR_")
  );
}

/**
 * Shared Supabase client (null when placeholder credentials are still active).
 */
export const supabase = isSupabaseConfigured()
  ? createClient(SUPABASE_CONFIG.url.trim().replace(/\/+$/, ""), SUPABASE_CONFIG.anonKey.trim())
  : null;
