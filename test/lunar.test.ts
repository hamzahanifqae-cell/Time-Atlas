import { describe, it, expect } from "vitest";
import { getSublunarPoint } from "../src/lib/time/lunar";
import { getSubsolarPoint } from "../src/lib/time/solar";
import { latLonToVector3 } from "../src/lib/geo/sphere";

/** Angle in degrees between two points on the globe. */
function separation(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const p = latLonToVector3(a.lat, a.lon);
  const q = latLonToVector3(b.lat, b.lon);
  return (Math.acos(Math.min(1, p.x * q.x + p.y * q.y + p.z * q.z)) * 180) / Math.PI;
}

describe("getSublunarPoint", () => {
  it("puts the Moon opposite the Sun at the total lunar eclipse of 3 March 2026", () => {
    const instant = Date.UTC(2026, 2, 3, 11, 33);
    expect(separation(getSublunarPoint(instant), getSubsolarPoint(instant))).toBeGreaterThan(177);
  });

  it("puts the Moon in line with the Sun at the total solar eclipse of 12 August 2026", () => {
    const instant = Date.UTC(2026, 7, 12, 17, 46);
    expect(separation(getSublunarPoint(instant), getSubsolarPoint(instant))).toBeLessThan(3);
  });

  it("keeps the Moon within its declination range and moves it westward through the day", () => {
    const start = Date.UTC(2026, 0, 15, 0);
    for (let h = 0; h < 24 * 30; h += 7) {
      expect(Math.abs(getSublunarPoint(start + h * 3_600_000).lat)).toBeLessThan(29);
    }
    const a = getSublunarPoint(start).lon;
    const b = getSublunarPoint(start + 3_600_000).lon;
    const westward = ((a - b + 540) % 360) - 180;
    expect(westward).toBeGreaterThan(13);
    expect(westward).toBeLessThan(16);
  });
});
