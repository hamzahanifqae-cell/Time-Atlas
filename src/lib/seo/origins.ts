/** Production hosts. Blog lives on its own subdomain; the app stays on the apex. */
export const MAIN_ORIGIN = "https://time-atlas.online";
export const BLOG_ORIGIN = "https://blog.time-atlas.online";

/** True when building or previewing the blog site (see astro.blog.config.mjs). */
export function isBlogBuild(): boolean {
  return import.meta.env.PUBLIC_SITE_KIND === "blog";
}

/** A path on the main TimeAtlas site. Absolute when rendered from the blog host. */
export function mainHref(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return isBlogBuild() ? new URL(normalized, MAIN_ORIGIN).toString() : normalized;
}

/** Blog index href. Absolute when rendered from the main site. */
export function blogHomeHref(): string {
  return isBlogBuild() ? "/" : `${BLOG_ORIGIN}/`;
}
