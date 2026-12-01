import { DateTime } from "luxon";

/** Local working day used to highlight overlap: 09:00 up to (not including) 17:00. */
export const WORK_START_HOUR = 9;
export const WORK_END_HOUR = 17;

export interface HourRow {
  /** UTC instant at the start of this hour in the base zone. */
  instant: number;
  baseHour: number;
  otherHour: number;
  otherMinute: number;
  /** Calendar days the other zone is ahead (+1) or behind (-1) the base zone at this instant. */
  otherDayShift: number;
  baseWorking: boolean;
  otherWorking: boolean;
}

function isWorking(hour: number, minute: number): boolean {
  const minutes = hour * 60 + minute;
  return minutes >= WORK_START_HOUR * 60 && minutes < WORK_END_HOUR * 60;
}

/** One row per hour of the base zone's local calendar day containing `epochMs`.
 *  Iterates in real (UTC) hours, so a daylight-saving day has 23 or 25 rows. */
export function hourRows(baseTz: string, otherTz: string, epochMs: number): HourRow[] {
  const start = DateTime.fromMillis(epochMs, { zone: baseTz }).startOf("day");
  const end = start.plus({ days: 1 });
  const rows: HourRow[] = [];
  for (let t = start.toMillis(); t < end.toMillis(); t += 3_600_000) {
    const base = DateTime.fromMillis(t, { zone: baseTz });
    const other = DateTime.fromMillis(t, { zone: otherTz });
    const dayShift = Math.round(
      other.startOf("day").setZone("UTC", { keepLocalTime: true }).diff(
        base.startOf("day").setZone("UTC", { keepLocalTime: true }),
        "days",
      ).days,
    );
    rows.push({
      instant: t,
      baseHour: base.hour,
      otherHour: other.hour,
      otherMinute: other.minute,
      otherDayShift: dayShift,
      baseWorking: isWorking(base.hour, base.minute),
      otherWorking: isWorking(other.hour, other.minute),
    });
  }
  return rows;
}

/** Consecutive runs of rows where both places are inside working hours. */
export function overlapRuns(rows: HourRow[]): HourRow[][] {
  const runs: HourRow[][] = [];
  let current: HourRow[] = [];
  for (const row of rows) {
    if (row.baseWorking && row.otherWorking) {
      current.push(row);
    } else if (current.length) {
      runs.push(current);
      current = [];
    }
  }
  if (current.length) runs.push(current);
  return runs;
}

/** Calendar days `otherTz` is ahead (+) or behind (-) `baseTz` at the instant. */
export function dayShift(baseTz: string, otherTz: string, epochMs: number): number {
  const base = DateTime.fromMillis(epochMs, { zone: baseTz }).toISODate();
  const other = DateTime.fromMillis(epochMs, { zone: otherTz }).toISODate();
  if (!base || !other) return 0;
  return Math.round(DateTime.fromISO(other, { zone: "UTC" }).diff(DateTime.fromISO(base, { zone: "UTC" }), "days").days);
}

/** "5 hours 30 minutes" / "1 hour" / "45 minutes" — the size of a gap, without direction. */
export function formatGapLength(diffMinutes: number): string {
  const total = Math.round(Math.abs(diffMinutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  const parts: string[] = [];
  if (h) parts.push(`${h} hour${h === 1 ? "" : "s"}`);
  if (m) parts.push(`${m} minute${m === 1 ? "" : "s"}`);
  return parts.join(" ") || "0 minutes";
}

/** "1 PM" / "13:00" for an hour row label. Minutes are shown when they are not :00. */
export function formatHour(hour: number, minute: number, hour12: boolean): string {
  const mm = String(minute).padStart(2, "0");
  if (!hour12) return `${String(hour).padStart(2, "0")}:${mm}`;
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}${minute ? `:${mm}` : ""} ${hour < 12 ? "AM" : "PM"}`;
}
