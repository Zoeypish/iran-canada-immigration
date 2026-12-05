import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { DirectoryList } from "@/components/DirectoryList";
import { DirectoryTabs, Notice, PageTitle } from "@/components/ui";
import { loadPeople } from "@/lib/data";
import { t, type Locale } from "@/lib/i18n";
import { REGISTERS } from "@/lib/registers";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta({ locale, rest: "directory/", title: t(locale).nav.directory });
}

export default async function Directory({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const d = t(l).directory;
  const people = loadPeople();
  return (
    <div className="space-y-6">
      <DirectoryTabs l={l} active="directory" />
      <PageTitle title={d.title} intro={d.intro} />
      <Notice tone="warn">
        <p>{d.noRatings}</p>
        <p className="mt-1 font-medium">{d.checkYourself}</p>
      </Notice>
      {people.length === 0 && (
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="leading-8">{d.empty}</p>
          <ul className="mt-3 list-disc space-y-1 ps-5">
            {REGISTERS.map((r) => (
              <li key={r.url}>
                <a className="text-accent underline" href={r.url}>
                  {l === "fa" ? r.name_fa : r.name_en}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {people.length > 0 && <DirectoryList people={people} locale={l} />}
    </div>
  );
}
