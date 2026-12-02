import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

// Target of the link in Supabase's confirmation email.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const nextParam = searchParams.get("next") ?? "/fa/pro/dashboard/";
  const next = /^\/(fa|en)\//.test(nextParam) ? nextParam : "/fa/pro/dashboard/";
  const supabase = await supabaseServer();
  const code = searchParams.get("code");
  if (supabase && tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, origin));
  } else if (supabase && code) {
    // Default Supabase email template (PKCE link)
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }
  return NextResponse.redirect(new URL(next.replace(/dashboard\/?$/, "login/") + "?error=confirm", origin));
}
