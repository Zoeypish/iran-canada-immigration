import { redirect } from "next/navigation";
import { AuthForm } from "@/components/pro/AuthForm";
import { Notice } from "@/components/ui";
import type { Locale } from "@/lib/i18n";
import { pro } from "@/lib/i18n-pro";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Login({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ error?: string }> }) {
  const { locale } = await params;
  const { error } = await searchParams;
  const supabase = await supabaseServer();
  if (!supabase) return <Notice>{pro(locale).notConfigured}</Notice>;
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect(`/${locale}/pro/dashboard/`);
  return <AuthForm locale={locale} initialError={error ? (locale === "fa" ? "تأیید ایمیل ناموفق بود. دوباره تلاش کنید." : "Email confirmation failed. Please try again.") : undefined} />;
}
