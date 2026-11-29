import { createClient } from "@supabase/supabase-js";

const env = (typeof import.meta !== "undefined" && import.meta.env) || (typeof process !== "undefined" && process.env) || {};
const DEFAULT_SUPABASE_URL = "https://rxmfolrwycvqkuyddman.supabase.co";
const DEFAULT_SUPABASE_KEY = "sb_publishable_clzZs_MD1L6QoFJvnJl1Gw_eNilBWf7";

const url = env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_KEY;

export const supabase = url && publishableKey ? createClient(url, publishableKey) : null;

export const ADMIN_EMAILS = [
  "mdsharifmolla354@gmail.com",
  "87subratajana87@gmail.com"
];

export const isSuperAdminEmail = (email) => {
  if (!email) return false;
  return ADMIN_EMAILS.includes(String(email).trim().toLowerCase());
};
