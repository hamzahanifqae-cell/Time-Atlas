// Copy the blog-specific Apache rules into dist-blog after `astro build`.
// The apex public/.htaccess must not be used on blog.time-atlas.online.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = join(root, "deploy", "blog.htaccess");
const dest = join(root, "dist-blog", ".htaccess");

export function writeBlogHtaccess() {
  if (!existsSync(src)) {
    throw new Error(`Missing ${src}`);
  }
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(src, dest);
  const body = readFileSync(dest, "utf8");
  if (!body.includes("blog.time-atlas.online")) {
    throw new Error(`${dest} is missing blog.time-atlas.online host rules`);
  }
  // Apex-only canonicalize must never remain on the blog artifact.
  if (/RewriteCond %\{HTTP_HOST\} !\^time-atlas\\.online\$/m.test(body)) {
    throw new Error(`${dest} still contains apex host rewrite rules`);
  }
  console.log(`Wrote ${dest}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeBlogHtaccess();
}
