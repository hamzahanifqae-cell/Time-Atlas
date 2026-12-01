import { describe, it, expect } from "vitest";
import { postBySlug, posts } from "../src/lib/blog/posts";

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
});
