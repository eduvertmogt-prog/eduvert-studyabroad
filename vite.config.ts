import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer";
import { veAutoPlugin } from "./ve/core/vite-plugin";

const root = fileURLToPath(new URL(".", import.meta.url));

/** Components whose elements the visual editor prepares automatically (see ve/core/vite-plugin.ts). */
const VE_EXCLUDE = [
  // Site-wide pieces belong to a site-wide document, not to each page: not editable yet.
  "components/site-header.tsx",
  "components/site-footer.tsx",
  "components/intro.tsx",
  "components/chrome-gate.tsx",
  "components/attribution-capture.tsx",
  // Forms send enquiries to the CRM; their fields and wording stay in code.
  "components/booking-dialog.tsx",
  "components/enquiry-form.tsx",
  "components/study-abroad/letter.tsx",
];

export default defineConfig({
  plugins: [
    veAutoPlugin({
      root,
      include: (file) =>
        (file.startsWith("components/") || (file.startsWith("app/") && file.endsWith("page.tsx"))) &&
        !file.startsWith("app/edit/") &&
        // The advertising landing page has its own form flow and is not part of the editor yet.
        !file.startsWith("components/landing/") &&
        !VE_EXCLUDE.includes(file),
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
