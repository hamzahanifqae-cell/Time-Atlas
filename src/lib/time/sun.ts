import { DateTime } from "luxon";

/**
 * Sunrise, sunset and solar noon for a place on its local calendar day, using NOAA's
 * low-precision solar equations (equation of time + declination, standard refraction of
 * 0.833°). Good to within a minute or two away from the poles: fine for a widget, not an
 * almanac.
 */
export type SunDay =
  | { kind: "normal"; sunrise: number; sunset: number; noon: number; dayMinutes: number }
  | { kind: "polar-day"; noon: number }
  | { kind: "polar-night"; noon: number };

const RAD = Math.PI / 180;

export function sunDay(lat: number, lon: number, tz: string, epochMs: number): SunDay {
  const local = DateTime.fromMillis(epochMs, { zone: tz });
  const utcMidnight = Date.UTC(local.year, local.month - 1, local.day);
  // Evaluate the sun's position around local noon for this calendar day.
  // Local solar noon is about (12 − lon/15) hours UTC, i.e. (−lon/15) hours from 12:00 UTC.
  const gamma = ((2 * Math.PI) / 365) * (local.ordinal - 1 + -lon / 15 / 24);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const noon = utcMidnight + (720 - 4 * lon - eqTime) * 60_000;
  const cosHa = Math.cos(90.833 * RAD) / (Math.cos(lat * RAD) * Math.cos(decl)) - Math.tan(lat * RAD) * Math.tan(decl);
  if (cosHa < -1) return { kind: "polar-day", noon };
  if (cosHa > 1) return { kind: "polar-night", noon };
  const haDeg = Math.acos(cosHa) / RAD;
  const sunrise = noon - 4 * haDeg * 60_000;
  const sunset = noon + 4 * haDeg * 60_000;
  return { kind: "normal", sunrise, sunset, noon, dayMinutes: Math.round(8 * haDeg) };
}

/** Next clock change in a zone after `fromMs`, found minute-exactly; null if none within ~13 months. */
export function nextClockChange(
  tz: string,
  fromMs: number,
  offsetOf: (tz: string, ms: number) => number,
): { instant: number; fromOffset: number; toOffset: number } | null {
  const day = 86_400_000;
  const start = offsetOf(tz, fromMs);
  let lo = fromMs;
  for (let t = fromMs + day; t <= fromMs + 400 * day; t += day) {
    if (offsetOf(tz, t) === start) {
      lo = t;
      continue;
    }
    let hi = t;
    while (hi - lo > 60_000) {
      const mid = lo + Math.floor((hi - lo) / 120_000) * 60_000;
      if (offsetOf(tz, mid) === start) lo = mid;
      else hi = mid;
    }
    return { instant: hi, fromOffset: start, toOffset: offsetOf(tz, hi) };
  }
  return null;
}
