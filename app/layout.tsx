import type { Metadata } from "next";
import { AttributionCapture } from "../components/attribution-capture";
import { ChromeGate } from "../components/chrome-gate";
import { Intro } from "../components/intro";
import { landingPath } from "../lib/landing-route";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { VeShared } from "../ve/core/shared";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Eduvert Study Abroad",
    template: "%s",
  },
  description:
    "Study abroad counselling from Eduvert in Navi Mumbai. Destinations, applications, visas, and a consultation you can book.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AttributionCapture />
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{document.documentElement.classList.add("js");var p=location.pathname;if(/[?&]ve=/.test(location.search)||p==="/edit"){document.documentElement.classList.add("intro-skip");return}if(p==="' +
              landingPath +
              '"||p.indexOf("' +
              landingPath +
              '/")===0){document.documentElement.classList.add("intro-skip");return}if(matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("intro-skip");return}var nav=performance.getEntriesByType("navigation")[0];var played=sessionStorage.getItem("eduvert-intro")==="1";if(nav&&nav.type!=="reload"&&played){document.documentElement.classList.add("intro-skip")}else{document.documentElement.classList.add("intro-lock-scroll")}}catch(e){}})();',
          }}
        />
        <ChromeGate>
          <Intro />
        </ChromeGate>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <ChromeGate>
          <VeShared>
            <SiteHeader />
          </VeShared>
        </ChromeGate>
        {children}
        <ChromeGate>
          <VeShared>
            <SiteFooter />
          </VeShared>
        </ChromeGate>
      </body>
    </html>
  );
}
