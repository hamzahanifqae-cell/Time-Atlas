import { describe, it, expect } from "vitest";
import { clockChanges, sharedWorkingHours, hourMatches, gapText, JANUARY, JULY } from "../src/lib/blog/zoneFacts";

describe("clockChanges", () => {
  it("finds the 2026 US changes at 02:00 local", () => {
    const changes = clockChanges("America/New_York", 2026);
    expect(changes.map((c) => [c.direction, c.before, c.after])).toEqual([
      ["forward", "Sunday 8 March 2026, 02:00", "03:00"],
      ["back", "Sunday 1 November 2026, 02:00", "01:00"],
    ]);
  });

  it("finds the UK changes and the half-hour Lord Howe shift", () => {
    expect(clockChanges("Europe/London", 2026).map((c) => c.before)).toEqual([
      "Sunday 29 March 2026, 01:00",
      "Sunday 25 October 2026, 02:00",
    ]);
    expect(clockChanges("Australia/Lord_Howe", 2026).map((c) => [c.fromOffset, c.toOffset])).toEqual([
      ["UTC+11", "UTC+10:30"],
      ["UTC+10:30", "UTC+11"],
    ]);
  });

  it("returns nothing for zones without daylight saving", () => {
    expect(clockChanges("Asia/Kolkata", 2026)).toEqual([]);
  });
});

describe("sharedWorkingHours", () => {
  it("is exact to the minute for half-hour zones", () => {
    expect(sharedWorkingHours("Europe/London", "Asia/Kolkata", "2026-01-15")).toEqual({
      base: "9 AM–11:30 AM",
      other: "2:30 PM–5 PM",
      minutes: 150,
    });
  });

  it("finds the next-day overlap and reports none when days never meet", () => {
    expect(sharedWorkingHours("America/Los_Angeles", "Asia/Tokyo", "2026-01-15")).toEqual({ base: "4 PM–5 PM", other: "9 AM–10 AM", minutes: 60 });
    expect(sharedWorkingHours("America/New_York", "Asia/Kolkata", "2026-01-15")).toBeNull();
  });
});

describe("hourMatches and gapText", () => {
  it("maps New York mornings to Indian evenings", () => {
    expect(hourMatches("America/New_York", "Asia/Kolkata", "2026-01-15", [8, 18])).toEqual([
      { base: "8:00 AM", other: "6:30 PM", otherDay: "same day" },
      { base: "6:00 PM", other: "4:30 AM", otherDay: "next day" },
    ]);
    expect(gapText("America/New_York", "Asia/Kolkata", JANUARY)).toBe("10 hours 30 minutes ahead");
    expect(gapText("America/New_York", "Asia/Kolkata", JULY)).toBe("9 hours 30 minutes ahead");
  });
});
