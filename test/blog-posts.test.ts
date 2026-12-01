import { describe, it, expect, vi } from "vitest";
import { postBySlug, postHref, postPath, posts } from "../src/lib/blog/posts";
import { BLOG_ORIGIN } from "../src/lib/seo/origins";

describe("blog posts", () => {
  it("have unique slugs and valid related links", () => {
    expect(new Set(posts.map((p) => p.slug)).size).toBe(posts.length);
    for (const post of posts) {
      for (const slug of post.related) expect(postBySlug(slug), `${post.slug} -> ${slug}`).toBeDefined();
      expect(post.related).not.toContain(post.slug);
    }
  });

  it("keep titles and descriptions within search-result lengths", () => {
    for (const post of posts) {
      expect(`${post.title} — TimeAtlas`.length, post.slug).toBeLessThanOrEqual(70);
      expect(post.description.length, post.slug).toBeGreaterThan(110);
      expect(post.description.length, post.slug).toBeLessThanOrEqual(165);
    }
  });

  it("uses absolute blog URLs from the main site build", () => {
    const post = posts[0]!;
    expect(postPath(post)).toBe(`/${post.slug}/`);
    expect(postHref(post)).toBe(`${BLOG_ORIGIN}/${post.slug}/`);
  });
});

describe("blog post hrefs on the blog host", () => {
  it("uses root-relative paths when PUBLIC_SITE_KIND=blog", async () => {
    vi.stubEnv("PUBLIC_SITE_KIND", "blog");
    vi.resetModules();
    const { postHref: blogPostHref, posts: blogPosts } = await import("../src/lib/blog/posts");
    const post = blogPosts[0]!;
    expect(blogPostHref(post)).toBe(`/${post.slug}/`);
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});

