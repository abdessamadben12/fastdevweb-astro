import { defineConfig } from "astro/config";

import tailwind from "@astrojs/tailwind";

// https://astro.build/config
export default defineConfig({
  site: "https://fastdevweb.com",
  integrations: [tailwind({ configFile: "./tailwind.config.mjs" })],
  devToolbar: { enabled: false },
  // Inline the CSS in each page: removes render-blocking requests
  build: { inlineStylesheets: "always" },
});
