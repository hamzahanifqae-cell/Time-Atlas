import { describe, it, expect } from "vitest";
import { hourRows, overlapRuns, dayShift, formatGapLength, formatHour } from "../src/lib/time/compare";

describe("hourRows", () => {
  it("has 24 rows on a normal day and maps hours across zones", () => {
    const rows = hourRows("America/New_York", "Europe/London", Date.UTC(2026, 0, 15, 15));
    expect(rows).toHaveLength(24);
    // 09:00 in New York is 14:00 in London in January (5 hours apart).
    const nine = rows.find((r) => r.baseHour === 9)!;
    expect(nine.otherHour).toBe(14);
    expect(nine.otherDayShift).toBe(0);
  });

  it("has 23 rows on the spring-forward day", () => {
    // US clocks move forward on 8 March 2026.
    expect(hourRows("America/New_York", "UTC", Date.UTC(2026, 2, 8, 17))).toHaveLength(23);
  });

  it("keeps half-hour offsets and flags the next day", () => {
    const rows = hourRows("Europe/London", "Asia/Kolkata", Date.UTC(2026, 0, 15, 12));
    const late = rows.find((r) => r.baseHour === 20)!;
    expect(late.otherHour).toBe(1);
    expect(late.otherMinute).toBe(30);
    expect(late.otherDayShift).toBe(1);
  });
});

describe("overlapRuns", () => {
  it("finds the shared working hours of London and New York", () => {
    const rows = hourRows("Europe/London", "America/New_York", Date.UTC(2026, 0, 15, 12));
    const runs = overlapRuns(rows);
    expect(runs).toHaveLength(1);
    // London 14:00-17:00 is New York 09:00-12:00.
    expect(runs[0].map((r) => r.baseHour)).toEqual([14, 15, 16]);
  });

  it("counts an overlap that falls on the other city's next day", () => {
    // 16:00 in Los Angeles is 09:00 the next morning in Tokyo.
    const runs = overlapRuns(hourRows("America/Los_Angeles", "Asia/Tokyo", Date.UTC(2026, 0, 15, 20)));
    expect(runs).toHaveLength(1);
    expect(runs[0].map((r) => [r.baseHour, r.otherHour, r.otherDayShift])).toEqual([[16, 9, 1]]);
  });

  it("returns nothing when working days never meet", () => {
    // New York 09:00-17:00 is 23:00-07:00 in Tokyo in January.
    const rows = hourRows("America/New_York", "Asia/Tokyo", Date.UTC(2026, 0, 15, 15));
    expect(overlapRuns(rows)).toEqual([]);
  });
});

describe("dayShift and formatting", () => {
  it("reports when the other city is already on the next day", () => {
    // 22:00 on 15 January in New York is 12:00 on 16 January in Tokyo.
    expect(dayShift("America/New_York", "Asia/Tokyo", Date.UTC(2026, 0, 16, 3))).toBe(1);
    expect(dayShift("Asia/Tokyo", "America/New_York", Date.UTC(2026, 0, 16, 3))).toBe(-1);
  });

  it("formats gap lengths and hours", () => {
    expect(formatGapLength(330)).toBe("5 hours 30 minutes");
    expect(formatGapLength(-60)).toBe("1 hour");
    expect(formatHour(0, 0, true)).toBe("12 AM");
    expect(formatHour(13, 30, true)).toBe("1:30 PM");
    expect(formatHour(9, 0, false)).toBe("09:00");
  });
});
