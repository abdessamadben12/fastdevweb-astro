import { defineConfig } from "astro/config";
import { existsSync, readFileSync } from "node:fs";

import tailwind from "@astrojs/tailwind";

/* 301 redirects managed in the admin (old article URLs), downloaded by scripts/fetch-posts.mjs.
   On a static host, Astro writes a redirect page for each one (meta refresh + canonical). */
const redirectsFile = new URL("./src/data/cms/redirects.json", import.meta.url);
const cmsRedirects = existsSync(redirectsFile)
  ? Object.fromEntries(
      JSON.parse(readFileSync(redirectsFile, "utf8")).map((r) => [r.from, { status: r.code, destination: r.to }])
    )
  : {};

// https://astro.build/config
export default defineConfig({
  site: "https://fastdevweb.com",
  integrations: [tailwind({ configFile: "./tailwind.config.mjs" })],
  devToolbar: { enabled: false },
  // Inline the CSS in each page: removes render-blocking requests
  build: { inlineStylesheets: "always" },
  redirects: cmsRedirects,
});
