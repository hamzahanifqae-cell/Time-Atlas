// @ts-check
/**
 * Blog site build for https://blog.time-atlas.online/
 * Usage: PUBLIC_SITE_KIND=blog PUBLIC_SITE_ORIGIN=https://blog.time-atlas.online npm run build:blog
 */
import { defineConfig } from "astro/config";
import { loadEnv } from "vite";

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

import { buildSiteConfig } from "./src/config/fromEnv.ts";
import { assertReleaseReady } from "./src/config/site-node.ts";
import { isIndexableSitemapUrl } from "./src/lib/seo/sitemapFilter.ts";

const mode = process.env.NODE_ENV === "development" ? "development" : "production";
const env = {
  ...loadEnv(mode, process.cwd(), ""),
  PUBLIC_SITE_KIND: "blog",
  PUBLIC_SITE_ORIGIN: process.env.PUBLIC_SITE_ORIGIN || loadEnv(mode, process.cwd(), "").PUBLIC_SITE_ORIGIN || "https://blog.time-atlas.online",
  PUBLIC_ALLOW_LOCAL_BUILD: process.env.PUBLIC_ALLOW_LOCAL_BUILD || loadEnv(mode, process.cwd(), "").PUBLIC_ALLOW_LOCAL_BUILD,
};
const isLocalBuild = env.PUBLIC_ALLOW_LOCAL_BUILD === "true";
const isDevServer = process.argv.includes("dev");

const config = buildSiteConfig(env, { isLocalBuild: isLocalBuild || isDevServer });

if (!isDevServer) {
  assertReleaseReady(config);
}

const site = config.productionOrigin ?? "https://blog.time-atlas.online";

export default defineConfig({
  site,
  srcDir: "src/blog-site",
  outDir: "dist-blog",
  trailingSlash: "always",
  compressHTML: false,
  integrations: [
    react(),
    sitemap({
      filter: isIndexableSitemapUrl,
    }),
    {
      name: "write-blog-htaccess",
      hooks: {
        "astro:build:done": async () => {
          const { writeBlogHtaccess } = await import("./scripts/write-blog-htaccess.mjs");
          writeBlogHtaccess();
        },
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    envPrefix: "PUBLIC_",
    define: {
      "import.meta.env.PUBLIC_SITE_KIND": JSON.stringify("blog"),
      "import.meta.env.PUBLIC_SITE_ORIGIN": JSON.stringify(site),
    },
  },
});
