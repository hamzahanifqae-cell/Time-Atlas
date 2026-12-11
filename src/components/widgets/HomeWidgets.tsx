import { useEffect, useMemo, useState } from "react";
import { useStore } from "@nanostores/react";
import { DateTime } from "luxon";
import { $referenceInstant, deviceTimeZone } from "../../stores/clock";
import { $preferences } from "../../stores/preferences";
import { $selection, selectCity } from "../../stores/location";
import { useHydrated } from "../../lib/hooks/useHydrated";
import { getClockParts } from "../../lib/time/format";
import { getOffsetMinutes } from "../../lib/time/offset";
import { nextClockChange, sunDay } from "../../lib/time/sun";
import type { City } from "../../lib/geo/types";

const HERE_KEY = "ta-sun-location";

const STRIP = [
  { name: "London", tz: "Europe/London", lat: 51.5074, lon: -0.1278 },
  { name: "New York", match: "New York City", tz: "America/New_York", lat: 40.7128, lon: -74.006 },
  { name: "Los Angeles", tz: "America/Los_Angeles", lat: 34.0522, lon: -118.2437 },
  { name: "Dubai", tz: "Asia/Dubai", lat: 25.2048, lon: 55.2708 },
  { name: "Karachi", tz: "Asia/Karachi", lat: 24.8607, lon: 67.0011 },
  { name: "New Delhi", tz: "Asia/Kolkata", lat: 28.6139, lon: 77.209 },
  { name: "Tokyo", tz: "Asia/Tokyo", lat: 35.6762, lon: 139.6503 },
  { name: "Sydney", tz: "Australia/Sydney", lat: -33.8688, lon: 151.2093 },
];

// One representative zone per daylight-saving region.
const DST_REGIONS = [
  { label: "US & Canada", tz: "America/New_York" },
  { label: "UK & Ireland", tz: "Europe/London" },
  { label: "Most of Europe", tz: "Europe/Paris" },
  { label: "Israel", tz: "Asia/Jerusalem" },
  { label: "Egypt", tz: "Africa/Cairo" },
  { label: "Chile", tz: "America/Santiago" },
  { label: "South-east Australia", tz: "Australia/Sydney" },
  { label: "New Zealand", tz: "Pacific/Auckland" },
];

const isDay = (lat: number, lon: number, tz: string, now: number) => {
  const d = sunDay(lat, lon, tz, now);
  return d.kind === "polar-day" || (d.kind === "normal" && now >= d.sunrise && now < d.sunset);
};

const hm = (tz: string, ms: number, hour12: boolean) => {
  const p = getClockParts(tz, ms, hour12);
  return p.ampm ? `${p.hm} ${p.ampm}` : p.hm;
};

const span = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min`;
};

function countdown(ms: number): string {
  const min = Math.max(0, Math.round(ms / 60_000));
  const days = Math.floor(min / 1440);
  if (days >= 2) return `in ${days} days`;
  if (days === 1) return `in 1 day ${Math.floor((min % 1440) / 60)} h`;
  return `in ${span(min)}`;
}

function relativeDay(tz: string, now: number): string | null {
  // Compare calendar dates, not instants: midnight in two zones is a different moment.
  const date = (zone: string) => DateTime.fromISO(DateTime.fromMillis(now, { zone }).toISODate()!, { zone: "UTC" });
  const diff = Math.round(date(tz).diff(date(deviceTimeZone), "days").days);
  return diff === 1 ? "Tomorrow" : diff === -1 ? "Yesterday" : null;
}

/** Home page widgets: live city clocks, the next clock changes worldwide, and today's sunrise and sunset. */
export default function HomeWidgets({ citiesById }: { citiesById: Map<number, City> }) {
  const hydrated = useHydrated();
  const now = useStore($referenceInstant);
  const { hour12 } = useStore($preferences);
  const selection = useStore($selection);

  // Clock changes only need working out once an hour.
  const [hourKey, setHourKey] = useState(() => Math.floor(Date.now() / 3_600_000));
  useEffect(() => {
    const id = setInterval(() => setHourKey(Math.floor(Date.now() / 3_600_000)), 60_000);
    return () => clearInterval(id);
  }, []);
  const changes = useMemo(() => {
    if (!hydrated) return [];
    const from = hourKey * 3_600_000;
    return DST_REGIONS.map((r) => ({ ...r, change: nextClockChange(r.tz, from, getOffsetMinutes) }))
      .filter((r): r is typeof r & { change: NonNullable<typeof r.change> } => r.change !== null)
      .sort((a, b) => a.change.instant - b.change.instant)
      .slice(0, 4);
  }, [hydrated, hourKey]);

  const byNameAndZone = useMemo(() => {
    const m = new Map<string, City>();
    for (const c of citiesById.values()) {
      const key = `${c.ascii}|${c.tz}`;
      if (!m.has(key) || m.get(key)!.pop < c.pop) m.set(key, c);
    }
    return m;
  }, [citiesById]);

  // The visitor's own position, if they shared it (kept on this device only).
  type Here = { lat: number; lon: number; tz: string; name: string };
  const [here, setHere] = useState<Here | null>(null);
  const [locStatus, setLocStatus] = useState<"idle" | "locating" | "denied" | "unsupported">("idle");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HERE_KEY) || "null");
      if (saved && typeof saved.lat === "number" && typeof saved.lon === "number") setHere(saved);
    } catch {
      // Nothing saved or storage blocked.
    }
  }, []);

  const nearestCity = (lat: number, lon: number): City | null => {
    let best: City | null = null;
    let bestD = Infinity;
    const cosLat = Math.cos((lat * Math.PI) / 180);
    for (const c of citiesById.values()) {
      const dLat = c.lat - lat;
      const dLon = (c.lon - lon) * cosLat;
      const d = dLat * dLat + dLon * dLon;
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  };

  const locateMe = () => {
    if (!("geolocation" in navigator)) {
      setLocStatus("unsupported");
      return;
    }
    setLocStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const near = nearestCity(coords.latitude, coords.longitude);
        // Rounded to about 1 km: plenty for sunrise times, and less precise than a raw fix.
        const spot: Here = {
          lat: Math.round(coords.latitude * 100) / 100,
          lon: Math.round(coords.longitude * 100) / 100,
          tz: near?.tz ?? deviceTimeZone,
          name: near?.name ?? "your location",
        };
        setHere(spot);
        setLocStatus("idle");
        try {
          localStorage.setItem(HERE_KEY, JSON.stringify(spot));
        } catch {
          // Private mode: it lasts for this visit only.
        }
        // Show the visitor's own sun rather than a city they picked earlier.
        if ($selection.get()?.type === "city") $selection.set(null);
      },
      () => setLocStatus("denied"),
      { maximumAge: 30 * 60_000, timeout: 15_000 },
    );
  };

  // Sun for the selected city, else the visitor's shared location, else the biggest city in their time zone.
  const sunPlace = useMemo((): (Here & { mine: boolean }) | null => {
    if (selection?.type === "city") {
      const c = citiesById.get(selection.id);
      if (c) return { lat: c.lat, lon: c.lon, tz: c.tz, name: c.name, mine: false };
    }
    if (here) return { ...here, mine: true };
    let best: City | null = null;
    for (const c of citiesById.values()) if (c.tz === deviceTimeZone && (!best || c.pop > best.pop)) best = c;
    return best ? { lat: best.lat, lon: best.lon, tz: best.tz, name: best.name, mine: false } : null;
  }, [selection, citiesById, here]);
  const sun = sunPlace && hydrated ? sunDay(sunPlace.lat, sunPlace.lon, sunPlace.tz, now) : null;

  return (
    <section className="home-widgets" aria-label="Live widgets">
      <div className="widget-card">
        <span className="atlas-section-label">AROUND THE WORLD RIGHT NOW</span>
        <ul className="world-strip">
          {STRIP.map((c) => {
            const city = byNameAndZone.get(`${"match" in c ? c.match : c.name}|${c.tz}`);
            const day = hydrated && isDay(c.lat, c.lon, c.tz, now);
            const rel = hydrated ? relativeDay(c.tz, now) : null;
            return (
              <li key={c.tz}>
                <button
                  type="button"
                  className="world-strip-item"
                  onClick={() => city && selectCity(city.id)}
                  disabled={!city}
                  aria-label={hydrated ? `${c.name}: ${hm(c.tz, now, hour12)}${rel ? `, ${rel.toLowerCase()}` : ""}. Show details` : c.name}
                >
                  <span className="world-strip-name">
                    <span aria-hidden="true">{hydrated ? (day ? "☀" : "☾") : "·"}</span> {c.name}
                  </span>
                  <span className="world-strip-time tabular">{hydrated ? hm(c.tz, now, hour12) : "––:––"}</span>
                  <span className="world-strip-day">{rel ?? (hydrated ? getClockParts(c.tz, now, hour12).weekday.slice(0, 3) : "")}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="widget-row">
        <div className="widget-card">
          <span className="atlas-section-label">NEXT CLOCK CHANGES</span>
          <ul className="dst-list">
            {changes.map(({ label, tz, change }) => {
              const forward = change.toOffset > change.fromOffset;
              // Wall-clock time just before and just after the change, e.g. 02:00 -> 03:00.
              const before = DateTime.fromMillis(change.instant, { zone: "UTC" }).plus({ minutes: change.fromOffset });
              const after = DateTime.fromMillis(change.instant, { zone: "UTC" }).plus({ minutes: change.toOffset });
              const fmt = (d: DateTime) => d.toFormat(hour12 ? "h:mm a" : "HH:mm");
              return (
                <li key={tz} className="dst-item">
                  <span className={`dst-arrow ${forward ? "is-forward" : "is-back"}`} aria-hidden="true">{forward ? "↑" : "↓"}</span>
                  <span className="dst-text">
                    <strong>{label}</strong>
                    <span>
                      {forward ? "Forward" : "Back"} 1 hour · {before.toFormat("ccc d LLL")}, {fmt(before)} → {fmt(after)}
                    </span>
                  </span>
                  <span className="dst-when tabular">{countdown(change.instant - now)}</span>
                </li>
              );
            })}
            {hydrated && changes.length === 0 && <li className="dst-item">No clock changes in the next year.</li>}
          </ul>
        </div>

        <div className="widget-card">
          <div className="sun-head">
            <span className="atlas-section-label">
              SUNRISE &amp; SUNSET{sunPlace ? ` · ${sunPlace.mine ? `NEAR ${sunPlace.name.toUpperCase()}` : sunPlace.name.toUpperCase()}` : ""}
            </span>
            <button type="button" className="sun-locate" onClick={locateMe} disabled={locStatus === "locating"}>
              <svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M10 18s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
                <circle cx="10" cy="8" r="2" />
              </svg>
              {locStatus === "locating" ? "Finding you…" : sunPlace?.mine ? "Update location" : "Use my location"}
            </button>
          </div>
          {locStatus === "denied" && <p className="sun-small">Location is turned off for this site. Allow it in your browser settings, or pick a city above.</p>}
          {locStatus === "unsupported" && <p className="sun-small">This browser can't share your location. Pick a city above instead.</p>}
          {sun && sunPlace ? (
            sun.kind === "normal" ? (
              <>
                <div className="sun-times">
                  <div>
                    <span className="sun-label">Sunrise</span>
                    <span className="sun-value tabular">{hm(sunPlace.tz, sun.sunrise, hour12)}</span>
                  </div>
                  <div>
                    <span className="sun-label">Sunset</span>
                    <span className="sun-value tabular">{hm(sunPlace.tz, sun.sunset, hour12)}</span>
                  </div>
                  <div>
                    <span className="sun-label">Daylight</span>
                    <span className="sun-value tabular">{span(sun.dayMinutes)}</span>
                  </div>
                </div>
                <div className="sun-track" aria-hidden="true">
                  <span className="sun-dot" style={{ left: `${Math.min(100, Math.max(0, ((now - sun.sunrise) / (sun.sunset - sun.sunrise)) * 100))}%` }} />
                </div>
                <p className="sun-note">
                  {now < sun.sunrise
                    ? `The sun rises ${countdown(sun.sunrise - now)}.`
                    : now < sun.sunset
                      ? `The sun sets ${countdown(sun.sunset - now)}. Solar noon is at ${hm(sunPlace.tz, sun.noon, hour12)}.`
                      : "The sun has set for today."}
                </p>
              </>
            ) : (
              <p className="sun-note">{sun.kind === "polar-day" ? "The sun doesn't set here today: it's midnight-sun season." : "The sun doesn't rise here today: it's polar night."}</p>
            )
          ) : (
            <p className="sun-note">{hydrated ? "Pick a city to see its sunrise and sunset." : "Loading…"}</p>
          )}
          <p className="sun-small">{sunPlace?.mine ? "Calculated for your location. Your position stays on this device." : "Times are calculated for the city centre and may differ by a minute or two."}</p>
        </div>
      </div>
    </section>
  );
}
