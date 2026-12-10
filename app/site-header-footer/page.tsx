import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "../../components/site-footer";
import { SiteHeader } from "../../components/site-header";
import { vePage } from "../../ve/core/page";
import { getVeDoc, getVeEditing } from "../../ve/core/runtime-server";
import { VeShared } from "../../ve/core/shared";
import { SHARED } from "../../ve/site";

export const metadata: Metadata = { title: "Header and footer · Eduvert editor", robots: { index: false, follow: false } };

/**
 * Where staff edit the header and footer every page shows (the editor's "Header and footer" document). The root
 * layout leaves its own copy off this address (ChromeGate). Visitors get "page not found".
 */
function HeaderFooterPreview() {
  if (!getVeEditing()) notFound();
  return (
    <VeShared doc={getVeDoc()} editing>
      <SiteHeader />
      <main id="content" style={{ minHeight: "60vh", display: "grid", placeItems: "center", padding: "160px 24px 80px", textAlign: "center" }}>
        <p>Header and footer: changes here appear on every page once published. Page content is edited on each page.</p>
      </main>
      <SiteFooter />
    </VeShared>
  );
}

export default vePage({ path: SHARED.path, template: "site" }, HeaderFooterPreview);
