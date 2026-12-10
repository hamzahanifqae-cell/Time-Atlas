// Prepare the blog subdomain docroot as a permanent redirect to /blog/ on the apex site.
// The blog content now lives on https://time-atlas.online/blog/.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = join(root, "deploy", "blog-subdomain-redirect.htaccess");
const destDir = join(root, "dist-blog");
const dest = join(destDir, ".htaccess");

export function writeBlogHtaccess() {
  if (!existsSync(src)) {
    throw new Error(`Missing ${src}`);
  }
  mkdirSync(destDir, { recursive: true });
  copyFileSync(src, dest);
  const body = readFileSync(dest, "utf8");
  if (!body.includes("https://time-atlas.online/blog/")) {
    throw new Error(`${dest} is missing the apex /blog/ redirect`);
  }
  // Tiny placeholder so the folder is clearly a redirect-only deploy artifact.
  writeFileSync(
    join(destDir, "index.html"),
    "<!doctype html><title>Moved</title><p>The TimeAtlas blog is at <a href=\"https://time-atlas.online/blog/\">time-atlas.online/blog/</a>.</p>\n",
  );
  console.log(`Wrote ${dest}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeBlogHtaccess();
}
