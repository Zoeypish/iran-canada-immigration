import { privatePage } from "@/lib/seo";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/pro/AuthForm";
import { Notice } from "@/components/ui";
import type { Locale } from "@/lib/i18n";
import { pro } from "@/lib/i18n-pro";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = privatePage;

export default async function Login({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ error?: string; confirmed?: string }>;
}) {
  const { locale } = await params;
  const { error, confirmed } = await searchParams;
  const p = pro(locale);
  const supabase = await supabaseServer();
  if (!supabase) return <Notice>{p.notConfigured}</Notice>;
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect(`/${locale}/pro/dashboard/`);
  const initialError = error === "expired" ? p.confirmExpired : error ? p.confirmFailed : undefined;
  const initialMessage = confirmed ? p.confirmedSignIn : undefined;
  return <AuthForm locale={locale} initialError={initialError} initialMessage={initialMessage} />;
}
