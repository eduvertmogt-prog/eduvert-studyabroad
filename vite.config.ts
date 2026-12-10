import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";
import { veAutoPlugin } from "./ve/core/vite-plugin";

const root = fileURLToPath(new URL(".", import.meta.url));

/** Components whose elements the visual editor prepares automatically (see ve/core/vite-plugin.ts). */
const VE_EXCLUDE = [
  // The opening intro animation stays in code.
  "components/intro.tsx",
  "components/chrome-gate.tsx",
  "components/attribution-capture.tsx",
  // Forms send enquiries to the CRM; their fields and wording stay in code.
  "components/booking-dialog.tsx",
  "components/enquiry-form.tsx",
  "components/study-abroad/letter.tsx",
  // The ad landing page's enquiry form (CRM flow) and its scroll-reveal script stay in code.
  "components/landing/landing-form.tsx",
  "components/landing/motion.tsx",
];

/** Parts every page shows: edited once, in the editor's "Header and footer" document (ve/site.ts SHARED). */
const VE_SHARED = ["components/site-header.tsx", "components/site-footer.tsx"];

export default defineConfig({
  // Part of the visitor page cache key (ve/core/page-cache.ts): a new deploy never serves an older build's pages.
  define: { __VE_BUILD__: JSON.stringify(Date.now().toString(36)) },
  plugins: [
    veAutoPlugin({
      root,
      include: (file) =>
        (file.startsWith("components/") || (file.startsWith("app/") && file.endsWith("page.tsx"))) &&
        !file.startsWith("app/edit/") &&
        !VE_EXCLUDE.includes(file),
      shared: (file) => VE_SHARED.includes(file),
      runtimeServer: fileURLToPath(new URL("./ve/core/runtime-server.ts", import.meta.url)),
      runtimeClient: fileURLToPath(new URL("./ve/core/runtime-client.tsx", import.meta.url)),
    }),
    vinext({
      images: { optimizer: imagesOptimizer() },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
