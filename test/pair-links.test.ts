import { describe, expect, it } from "vitest";
import { homePairs, pairs, pairsForZone } from "../src/lib/seo/pairs";
import { places } from "../src/lib/seo/places";

describe("country-pair links", () => {
  it("gives every pair page a link from at least one city page", () => {
    const linked = new Set(places.flatMap((place) => pairsForZone(place.zone).map((pair) => pair.slug)));
    expect(pairs.filter((pair) => !linked.has(pair.slug)).map((pair) => pair.slug)).toEqual([]);
  });

  it("covers cities in a country's other time zones", () => {
    expect(pairsForZone("America/Chicago").map((pair) => pair.slug)).toContain("uk-usa");
  });

  it("has no duplicates on the home page", () => {
    expect(new Set(homePairs).size).toBe(homePairs.length);
  });
});
