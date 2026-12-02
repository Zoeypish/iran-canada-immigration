// Static hosting has no server redirects, so the root page forwards to the Persian site.
export default function Home() {
  return (
    <>
      <meta httpEquiv="refresh" content="0; url=/fa/" />
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- different root layout, needs a full page load */}
      <main style={{ padding: 24, fontFamily: "system-ui" }}>
        {/* eslint-disable @next/next/no-html-link-for-pages */}
        <a href="/fa/">فارسی</a> · <a href="/en/">English</a>
      </main>
    </>
  );
}
