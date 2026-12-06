import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

// Target of the link in Supabase's confirmation email.
//
// Supabase's default "Confirm signup" template ({{ .ConfirmationURL }}) first confirms the
// address on Supabase's server, then sends the browser here with ?code=... (PKCE). We exchange
// the code for a session. If that fails (for example the link was opened in a different
// browser than the one used to sign up), the address is still confirmed, so we send the
// person to the sign-in page with a "confirmed, please sign in" message.
//
// A custom template using ?token_hash=...&type=... is also supported.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const nextParam = searchParams.get("next") ?? "/fa/pro/dashboard/";
  const next = /^\/(fa|en)\//.test(nextParam) ? nextParam : "/fa/pro/dashboard/";
  // Score check sign-ins go back to their results page (which carries the saved answers) and
  // offer the sign-in form again there; professional sign-ins go to the professional login.
  const scoreFlow = /^\/(fa|en)\/score\//.test(next);
  const login = (flag: string) =>
    NextResponse.redirect(
      new URL(scoreFlow ? `${next}${next.includes("?") ? "&" : "?"}signin=failed` : `${next.slice(0, 3)}/pro/login/?${flag}`, origin),
    );

  // Supabase reports a bad or expired link with error params instead of a code.
  if (searchParams.get("error") || searchParams.get("error_code")) {
    return login(searchParams.get("error_code") === "otp_expired" ? "error=expired" : "error=confirm");
  }

  const supabase = await supabaseServer();
  if (!supabase) return login("error=confirm");

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, origin));
    return login("error=expired");
  }
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
    return login("confirmed=1");
  }
  return login("error=confirm");
}
