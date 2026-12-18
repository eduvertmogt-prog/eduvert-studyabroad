import type { Metadata } from "next";
import { AttributionCapture } from "../components/attribution-capture";
import { ChromeGate } from "../components/chrome-gate";
import { Intro } from "../components/intro";
import { LeadFormPopUp } from "../components/lead-form/site-lead-form";
import { landingPath } from "../lib/landing-route";
import { siteOrigin } from "../lib/site-url";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { VeShared } from "../ve/core/shared";
import "./globals.css";

const origin = siteOrigin();

export const metadata: Metadata = {
  // Relative addresses in page metadata (sharing links, images) become full www.eduvertoverseas.com addresses.
  ...(origin ? { metadataBase: new URL(origin) } : {}),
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

/*
 * Tracking. Google Analytics 4 loads directly through Google's standard gtag.js snippet; its
 * `config` call is what records the page view. The Tag Manager (GTM-) container gets Google's
 * standard snippet, whose `gtm.js` event fires GTM's page-view triggers. Both share one
 * dataLayer, which is also where lib/landing-actions.ts `track()` sends page events (those
 * reach Tag Manager; GA4 on its own only reads gtag() calls).
 */
const ga4Id = "G-1DF6SBXBL8";
const gtmContainers = ["GTM-M2M7KB3F"];
const clarityId = "znolb4iu3c";
const metaPixelId = "2986458388383879";

const gtmScript =
  `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}');` +
  gtmContainers
    .map(
      (id) =>
        `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`,
    )
    .join("");

const clarityScript = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`;

const metaPixelScript = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {/* Search engine ownership checks. */}
        <meta name="google-site-verification" content="nnzQiZMRC0-2EcKX_Ho73V1-c2HF_b59q9uNadIFVps" />
        <meta name="msvalidate.01" content="20743C6FFFAC5AAC18254EBB34601342" />
        {/* The latin subset carries almost every glyph on the site, so fetch it with the HTML. */}
        <link rel="preload" href="/fonts/geist/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* Google Analytics 4 (gtag.js) and Google Tag Manager */}
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`} />
        <script dangerouslySetInnerHTML={{ __html: gtmScript }} />
        {/* Microsoft Clarity */}
        <script dangerouslySetInnerHTML={{ __html: clarityScript }} />
        {/* Meta Pixel */}
        <script dangerouslySetInnerHTML={{ __html: metaPixelScript }} />
      </head>
      <body>
        {/* No-script fallbacks for Tag Manager and the Meta Pixel belong at the top of the body. */}
        <noscript>
          {gtmContainers.map((id) => (
            <iframe
              key={id}
              src={`https://www.googletagmanager.com/ns.html?id=${id}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          ))}
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            alt=""
            src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
          />
        </noscript>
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
        <LeadFormPopUp />
        <ChromeGate>
          <VeShared>
            <SiteFooter />
          </VeShared>
        </ChromeGate>
      </body>
    </html>
  );
}
