import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found | Eduvert",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main id="content">
      <section className="section page-hero">
        <div className="shell" style={{ maxWidth: "40rem" }}>
          <p className="eyebrow">Page not found</p>
          <h1 className="section-title">This page is not on the site.</h1>
          <p className="lede" style={{ marginTop: "1.25rem" }}>
            The address may be out of date. The journal and the rest of Eduvert are still here.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="/blogs">
              Back to Blogs
            </a>
            <a className="btn btn-secondary" href="/">
              Home
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
