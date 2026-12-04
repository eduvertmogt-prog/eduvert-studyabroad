import type { Metadata } from "next";
import { ChromeGate } from "../components/chrome-gate";
import { Intro } from "../components/intro";
import { landingPath } from "../lib/landing-route";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Eduvert Study Abroad",
    template: "%s",
  },
  description:
    "Study abroad counselling from Eduvert in Navi Mumbai. Destinations, applications, visas, and a consultation you can book.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32 48x48" },
      { url: "/icon-32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {/* The latin subset carries almost every glyph on the site, so fetch it with the HTML. */}
        <link rel="preload" href="/fonts/geist/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{document.documentElement.classList.add("js");var p=location.pathname;if(p==="' +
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
          <SiteHeader />
        </ChromeGate>
        {children}
        <ChromeGate>
          <SiteFooter />
        </ChromeGate>
      </body>
    </html>
  );
}
