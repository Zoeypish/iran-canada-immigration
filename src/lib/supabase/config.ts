// Supabase also shows its API address (".../rest/v1/"). The client needs only the project address,
// so any path after the host is dropped.
export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/^(https?:\/\/[^/]+).*$/, "$1");
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

