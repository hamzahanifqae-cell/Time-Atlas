/** Production host. The blog lives on the main site under /blog/ (it moved back from blog.time-atlas.online). */
export const MAIN_ORIGIN = "https://time-atlas.online";
export const BLOG_ORIGIN = "https://time-atlas.online/blog";

/** True when building or previewing the blog site (see astro.blog.config.mjs). */
export function isBlogBuild(): boolean {
  return import.meta.env.PUBLIC_SITE_KIND === "blog";
}

/** A path on the main TimeAtlas site. Absolute when rendered from the blog host. */
export function mainHref(path: string): string {
  return path.startsWith("/") ? path : `/${path}`;
}

/** Blog index href. */
export function blogHomeHref(): string {
  return "/blog/";
}
