import Link from "next/link";
import { TOPICS, TOPIC_KEYS } from "@/lib/news";

// Shown for unknown addresses under /fa/ and /en/. It has no locale parameter, so it speaks both languages.
export default function NotFound() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <section dir="rtl" lang="fa">
        <h1 className="text-2xl font-bold">این صفحه پیدا نشد</h1>
        <p className="mt-2 leading-8 text-muted">ممکن است نشانی اشتباه باشد یا صفحه جابه‌جا شده باشد.</p>
        <ul className="mt-4 flex flex-wrap gap-2 text-sm">
          <li><Link className="text-accent underline" href="/fa/news/">اخبار</Link></li>
          {TOPIC_KEYS.map((k) => (
            <li key={k}><Link className="text-accent underline" href={`/fa/news/${k}/`}>{TOPICS[k].fa.name}</Link></li>
          ))}
          <li><Link className="text-accent underline" href="/fa/">آمار</Link></li>
        </ul>
      </section>
      <section dir="ltr" lang="en">
        <h2 className="text-2xl font-bold">Page not found</h2>
        <p className="mt-2 leading-8 text-muted">The address may be wrong, or the page has moved.</p>
        <ul className="mt-4 flex flex-wrap gap-2 text-sm">
          <li><Link className="text-accent underline" href="/en/news/">News</Link></li>
          {TOPIC_KEYS.map((k) => (
            <li key={k}><Link className="text-accent underline" href={`/en/news/${k}/`}>{TOPICS[k].en.name}</Link></li>
          ))}
          <li><Link className="text-accent underline" href="/en/">Statistics</Link></li>
        </ul>
      </section>
    </div>
  );
}
