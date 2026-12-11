import { describe, expect, it } from "vitest";
import { DateTime } from "luxon";
import { nextClockChange, sunDay } from "../src/lib/time/sun";
import { getOffsetMinutes } from "../src/lib/time/offset";

const local = (ms: number, tz: string) => DateTime.fromMillis(ms, { zone: tz }).toFormat("HH:mm");
const minutesApart = (a: string, b: string) => {
  const m = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  return Math.abs(m(a) - m(b));
};

describe("sunDay", () => {
  it("matches published London times at the summer solstice within 3 minutes", () => {
    const d = sunDay(51.5074, -0.1278, "Europe/London", Date.UTC(2026, 5, 21, 12));
    expect(d.kind).toBe("normal");
    if (d.kind !== "normal") return;
    // timeanddate.com: sunrise 04:43, sunset 21:21 BST.
    expect(minutesApart(local(d.sunrise, "Europe/London"), "04:43")).toBeLessThanOrEqual(3);
    expect(minutesApart(local(d.sunset, "Europe/London"), "21:21")).toBeLessThanOrEqual(3);
  });

  it("matches Sydney in December, east of Greenwich", () => {
    const d = sunDay(-33.8688, 151.2093, "Australia/Sydney", Date.UTC(2026, 11, 21, 2));
    if (d.kind !== "normal") throw new Error("expected a normal day");
    // timeanddate.com: sunrise 05:41, sunset 20:05 AEDT.
    expect(minutesApart(local(d.sunrise, "Australia/Sydney"), "05:41")).toBeLessThanOrEqual(3);
    expect(minutesApart(local(d.sunset, "Australia/Sydney"), "20:05")).toBeLessThanOrEqual(3);
  });

  it("reports polar night and midnight sun", () => {
    expect(sunDay(78.22, 15.65, "Arctic/Longyearbyen", Date.UTC(2026, 11, 21, 12)).kind).toBe("polar-night");
    expect(sunDay(78.22, 15.65, "Arctic/Longyearbyen", Date.UTC(2026, 5, 21, 12)).kind).toBe("polar-day");
  });
});

describe("nextClockChange", () => {
  it("finds the US spring change on 8 March 2026 at 2 AM", () => {
    const c = nextClockChange("America/New_York", Date.UTC(2026, 0, 15), getOffsetMinutes);
    expect(c).not.toBeNull();
    expect(new Date(c!.instant).toISOString()).toBe("2026-03-08T07:00:00.000Z");
    expect(c!.toOffset - c!.fromOffset).toBe(60);
  });

  it("returns null for a zone that never changes", () => {
    expect(nextClockChange("Asia/Karachi", Date.UTC(2026, 0, 15), getOffsetMinutes)).toBeNull();
  });
});
