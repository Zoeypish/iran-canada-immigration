import type { Metadata } from "next";
import { Notice, PageTitle } from "@/components/ui";
import { loadNews } from "@/lib/data";
import { formatDate, t, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: t(locale).nav.news };
}

export default async function News({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const d = t(l).news;
  const items = loadNews()?.items ?? [];
  return (
    <div>
      <PageTitle title={d.title} intro={d.intro} />
      {items.length === 0 && <Notice>{d.empty}</Notice>}
      <ul className="space-y-4">
        {items.map((n) => {
          const fa = l === "fa" && n.reviewed && n.title_fa;
          return (
            <li key={n.id} className="rounded-xl border border-border bg-surface p-5">
              <div className="text-xs text-muted">{formatDate(n.published, l)}</div>
              <h2 className="mt-1 font-semibold" lang={fa ? "fa" : "en"} dir={fa ? "rtl" : "ltr"}>
                {fa ? n.title_fa : n.title_en}
              </h2>
              {fa ? (
                <p className="mt-2 leading-8">{n.summary_fa}</p>
              ) : (
                <>
                  {n.summary_en && (
                    <p className="mt-2 text-sm leading-7" lang="en" dir="ltr">
                      {n.summary_en}
                    </p>
                  )}
                  {l === "fa" && <p className="mt-2 text-xs text-muted">{d.pending}</p>}
                </>
              )}
              <a className="mt-3 inline-block text-sm text-accent underline" href={n.url}>
                {d.read}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
