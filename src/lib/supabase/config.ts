export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** "delete" (default): evidence files are removed as soon as an admin reviews the case.
 *  A number of days: files are kept that long after review, then removed by the cleanup job. */
export const EVIDENCE_RETENTION = process.env.EVIDENCE_RETENTION ?? "delete";
