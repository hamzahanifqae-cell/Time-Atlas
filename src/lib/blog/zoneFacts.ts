import { DateTime } from "luxon";
import { formatOffsetLabel } from "../time/offset";
import { getSubsolarPoint } from "../time/solar";

/**
 * Facts for blog articles, computed at build time from the IANA rules (the same data the
 * clocks use), so tables never drift from what the world clock shows.
 */

export interface ClockChange {
  /** "forward" when the offset grows (daylight saving starts), "back" when it shrinks. */
  direction: "forward" | "back";
  /** Local wall-clock time just before the change, e.g. "Sunday 8 March 2026, 02:00". */
  before: string;
  /** Local wall-clock time just after the change, e.g. "03:00". */
  after: string;
  /** UTC offsets before and after, e.g. "UTC−5" -> "UTC−4". */
  fromOffset: string;
  toOffset: string;
  instant: number;
}

function offsetText(minutes: number): string {
  const sign = minutes < 0 ? "−" : "+";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return minutes === 0 ? "UTC" : `UTC${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

/** Every clock change in `zone` during `year`, found minute-exactly from the zone's rules. */
export function clockChanges(zone: string, year: number): ClockChange[] {
  const changes: ClockChange[] = [];
  const end = Date.UTC(year + 1, 0, 1);
  const step = 3_600_000;
  let t = Date.UTC(year, 0, 1);
  let prev = DateTime.fromMillis(t, { zone }).offset;
  for (t += step; t <= end; t += step) {
    const offset = DateTime.fromMillis(t, { zone }).offset;
    if (offset === prev) continue;
    // Narrow the change down to the exact minute.
    let lo = t - step;
    let hi = t;
    while (hi - lo > 60_000) {
      const mid = lo + Math.floor((hi - lo) / 120_000) * 60_000;
      if (DateTime.fromMillis(mid, { zone }).offset === prev) lo = mid;
      else hi = mid;
    }
    const before = DateTime.fromMillis(hi, { zone: "UTC" }).plus({ minutes: prev });
    const after = DateTime.fromMillis(hi, { zone });
    changes.push({
      direction: offset > prev ? "forward" : "back",
      before: before.toFormat("cccc d LLLL yyyy, HH:mm"),
      after: after.toFormat("HH:mm"),
      fromOffset: offsetText(prev),
      toOffset: offsetText(offset),
      instant: hi,
    });
    prev = offset;
  }
  return changes;
}

/** "UTC+5:30" style label for a zone at a given instant. */
export function offsetAt(zone: string, epochMs: number): string {
  return formatOffsetLabel(zone, epochMs);
}

export interface HourMatch {
  base: string;
  other: string;
  otherDay: "same day" | "next day" | "previous day";
}

/** Local times in `otherZone` for chosen whole hours in `baseZone` on a given date. */
export function hourMatches(baseZone: string, otherZone: string, isoDate: string, hours: number[]): HourMatch[] {
  return hours.map((hour) => {
    const base = DateTime.fromISO(`${isoDate}T${String(hour).padStart(2, "0")}:00`, { zone: baseZone });
    const other = base.setZone(otherZone);
    const dayDiff = Math.round(
      other.startOf("day").setZone("UTC", { keepLocalTime: true }).diff(base.startOf("day").setZone("UTC", { keepLocalTime: true }), "days").days,
    );
    return {
      base: base.toFormat("h:mm a"),
      other: other.toFormat("h:mm a"),
      otherDay: dayDiff > 0 ? "next day" : dayDiff < 0 ? "previous day" : "same day",
    };
  });
}

/**
 * Exact overlap of the 09:00–17:00 working day in both places on a given date (in the first
 * place), to the minute, e.g. { base: "9 AM–11:30 AM", other: "2:30 PM–5 PM", minutes: 150 }.
 * Null when the two working days never meet.
 */
export function sharedWorkingHours(
  baseZone: string,
  otherZone: string,
  isoDate: string,
): { base: string; other: string; minutes: number } | null {
  const baseStart = DateTime.fromISO(`${isoDate}T09:00`, { zone: baseZone });
  const baseEnd = DateTime.fromISO(`${isoDate}T17:00`, { zone: baseZone });
  const otherDate = baseStart.setZone(otherZone).startOf("day");
  let best: { start: number; end: number } | null = null;
  for (const shift of [-1, 0, 1]) {
    const day = otherDate.plus({ days: shift });
    const start = Math.max(baseStart.toMillis(), day.set({ hour: 9 }).toMillis());
    const end = Math.min(baseEnd.toMillis(), day.set({ hour: 17 }).toMillis());
    if (end > start && (!best || end - start > best.end - best.start)) best = { start, end };
  }
  if (!best) return null;
  const fmt = (ms: number, zone: string) => DateTime.fromMillis(ms, { zone }).toFormat("h:mm a").replace(":00", "");
  return {
    base: `${fmt(best.start, baseZone)}–${fmt(best.end, baseZone)}`,
    other: `${fmt(best.start, otherZone)}–${fmt(best.end, otherZone)}`,
    minutes: Math.round((best.end - best.start) / 60_000),
  };
}

/** "2 hours 30 minutes" for a length in minutes. */
export function durationText(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h} hour${h === 1 ? "" : "s"}` : "", m ? `${m} minutes` : ""].filter(Boolean).join(" ");
}

/** Hours between two zones at an instant, as "10 hours 30 minutes ahead" / "behind". */
export function gapText(baseZone: string, otherZone: string, epochMs: number): string {
  const diff = DateTime.fromMillis(epochMs, { zone: otherZone }).offset - DateTime.fromMillis(epochMs, { zone: baseZone }).offset;
  const abs = Math.abs(diff);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const size = [h ? `${h} hour${h === 1 ? "" : "s"}` : "", m ? `${m} minutes` : ""].filter(Boolean).join(" ");
  return diff === 0 ? "the same time" : `${size} ${diff > 0 ? "ahead" : "behind"}`;
}

/** Midday on 15 January and 15 July, used to show winter and summer offsets side by side. */
export const JANUARY = Date.UTC(2026, 0, 15, 12);
export const JULY = Date.UTC(2026, 6, 15, 12);

/**
 * Clock time (in `zone`) of solar noon at a longitude on a date: the moment the sun is due south
 * (or north), found from the same subsolar-point formula the globe uses. Accurate to a minute or two.
 */
export function solarNoon(longitude: number, isoDate: string, zone: string): string {
  // Solar noon is when the sun is over this meridian: the subsolar longitude equals ours.
  const day = DateTime.fromISO(isoDate, { zone: "UTC" }).toMillis();
  let guess = day + (12 - longitude / 15) * 3_600_000;
  for (let i = 0; i < 4; i++) {
    const sunLon = getSubsolarPoint(guess).lon;
    let delta = longitude - sunLon;
    delta = ((delta + 540) % 360) - 180;
    // The sun moves west by 15° per hour.
    guess -= (delta / 15) * 3_600_000;
  }
  return DateTime.fromMillis(guess, { zone }).toFormat("HH:mm");
}
