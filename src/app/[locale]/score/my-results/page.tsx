import type { Metadata } from "next";
import { MyResults } from "@/components/score/MyResults";
import type { Locale } from "@/lib/i18n";
import { sl } from "@/lib/score/labels";
import { privatePage } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale: l } = await params;
  return { ...privatePage, title: sl(l).myTitle };
}

export default async function MyResultsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  return (
    <div className="grid gap-5">
      <h1 className="text-2xl font-extrabold md:text-3xl">{sl(l).myTitle}</h1>
      <MyResults l={l} />
    </div>
  );
}
