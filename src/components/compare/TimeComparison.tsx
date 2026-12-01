import { useEffect, useMemo, useState } from "react";
import { useStore } from "@nanostores/react";
import { $referenceInstant, $mode, deviceTimeZone } from "../../stores/clock";
import { $preferences } from "../../stores/preferences";
import { $selection } from "../../stores/location";
import { getClockParts } from "../../lib/time/format";
import { formatOffsetLabel, getOffsetDifferenceMinutes } from "../../lib/time/offset";
import { dayShift, formatGapLength, formatHour, hourRows, overlapRuns, WORK_END_HOUR, WORK_START_HOUR } from "../../lib/time/compare";
import { safeGet, safeSet } from "../../lib/storage/safeStorage";
import SearchCombobox from "../search/SearchCombobox";
import type { City } from "../../lib/geo/types";

interface TimeComparisonProps {
  citiesById: Map<number, City>;
}

/** A side of the comparison: a city, or (for the first side) the visitor's own device zone. */
interface Place {
  label: string;
  detail: string;
  tz: string;
  cityId: number | null;
  /** ISO country code, shown in the search field so same-named cities stay distinct. */
  country: string;
}

const STORAGE_KEY = "timeatlas.compare.v1";

function cityPlace(city: City): Place {
  return { label: city.name, detail: [city.admin1, city.country].filter(Boolean).join(", "), tz: city.tz, cityId: city.id, country: city.country };
}

const devicePlace: Place = { label: "Your time", detail: deviceTimeZone.replace(/_/g, " "), tz: deviceTimeZone, cityId: null, country: "" };

/** Largest city with this exact name in a country, for sensible defaults. */
function findCity(citiesById: Map<number, City>, name: string, country: string): City | undefined {
  let best: City | undefined;
  for (const city of citiesById.values()) {
    if (city.ascii === name && city.country === country && (!best || city.pop > best.pop)) best = city;
  }
  return best;
}

export default function TimeComparison({ citiesById }: TimeComparisonProps) {
  const instant = useStore($referenceInstant);
  const mode = useStore($mode);
  const { hour12 } = useStore($preferences);
  const selection = useStore($selection);

  const defaultOther = useMemo(() => {
    const london = findCity(citiesById, "London", "GB");
    const newYork = findCity(citiesById, "New York City", "US") ?? findCity(citiesById, "New York", "US");
    return deviceTimeZone === "Europe/London" ? newYork ?? london : london ?? newYork;
  }, [citiesById]);

  const [base, setBase] = useState<Place>(devicePlace);
  const [other, setOther] = useState<Place | null>(null);

  // Restore the last pair from this browser (null = the device's own time), or use the defaults.
  const placeFor = (id: number | null | undefined): Place | null => {
    if (id === null) return devicePlace;
    const city = typeof id === "number" ? citiesById.get(id) : undefined;
    return city ? cityPlace(city) : null;
  };
  useEffect(() => {
    let saved: { base?: number | null; other?: number | null } | null = null;
    try {
      saved = JSON.parse(safeGet(STORAGE_KEY) ?? "null");
    } catch {
      saved = null;
    }
    const savedBase = saved ? placeFor(saved.base) : null;
    const savedOther = saved ? placeFor(saved.other) : null;
    if (savedBase && savedOther && savedBase.tz + savedBase.cityId !== savedOther.tz + savedOther.cityId) {
      setBase(savedBase);
      setOther(savedOther);
    } else if (defaultOther) {
      setOther(cityPlace(defaultOther));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [citiesById, defaultOther]);

  // A city chosen in the main search becomes the second place.
  useEffect(() => {
    if (selection?.type !== "city") return;
    const city = citiesById.get(selection.id);
    if (city) setOther(cityPlace(city));
  }, [selection, citiesById]);

  useEffect(() => {
    if (!other) return;
    safeSet(STORAGE_KEY, JSON.stringify({ base: base.cityId, other: other.cityId }));
  }, [base, other]);

  const rows = useMemo(() => (other ? hourRows(base.tz, other.tz, instant) : []), [base.tz, other?.tz, instant]);
  if (!other) return null;

  const diff = getOffsetDifferenceMinutes(base.tz, other.tz, instant);
  const shift = dayShift(base.tz, other.tz, instant);
  const runs = overlapRuns(rows);
  const longest = runs.reduce<typeof rows>((a, b) => (b.length > a.length ? b : a), []);
  const baseParts = getClockParts(base.tz, instant, hour12);
  const otherParts = getClockParts(other.tz, instant, hour12);
  const baseName = base.cityId === null ? "your time" : base.label;
  const currentHourStart = rows.reduce((found, row) => (row.instant <= instant ? row.instant : found), rows[0]?.instant ?? 0);

  const sentence =
    Math.round(diff) === 0
      ? `${other.label} has the same time as ${baseName}.`
      : `${other.label} is ${formatGapLength(diff)} ${diff > 0 ? "ahead of" : "behind"} ${baseName}.`;
  const daySentence = shift > 0 ? ` It is already ${otherParts.weekday} there.` : shift < 0 ? ` It is still ${otherParts.weekday} there.` : "";

  const sideCard = (place: Place, parts: ReturnType<typeof getClockParts>, which: "base" | "other") => (
    <div className="compare-side">
      <SearchCombobox
        label={which === "base" ? "First place to compare" : "Second place to compare"}
        placeholder="Search a city…"
        initialQuery={place.cityId === null ? "" : `${place.label}, ${place.country}`}
        onPickCity={(city) => (which === "base" ? setBase(cityPlace(city)) : setOther(cityPlace(city)))}
      />
      <div className="compare-clock">
        <p className="compare-place text-paper-100">{place.label}</p>
        <p className="compare-detail text-paper-600">{place.detail} · {formatOffsetLabel(place.tz, instant)}</p>
        <p className="compare-time tabular text-paper-100">
          {parts.hm}
          {parts.ampm && <span className="compare-ampm text-paper-400">{parts.ampm}</span>}
        </p>
        <p className="text-sm text-paper-400">{parts.weekday}, {parts.dateLabel}</p>
      </div>
      {place.cityId !== null && (which === "base" ? other : base).cityId !== null && (
        <button type="button" className="compare-reset text-paper-400 hover:text-paper-100" onClick={() => (which === "base" ? setBase(devicePlace) : setOther(devicePlace))}>
          Use my device time
        </button>
      )}
    </div>
  );

  return (
    <section aria-labelledby="time-comparison-heading" className="time-comparison rounded-2xl border border-navy-700 bg-navy-800/40 p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="time-comparison-heading" className="text-lg font-semibold text-paper-100">Time comparison</h2>
        <p className="text-sm text-paper-600">{mode === "live" ? "Live" : "At the time chosen in Time explorer"}</p>
      </div>

      <div className="compare-sides mt-4">
        {sideCard(base, baseParts, "base")}
        <button
          type="button"
          className="compare-swap"
          aria-label="Swap the two places"
          title="Swap"
          onClick={() => {
            setBase(other);
            setOther(base);
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M5 4h9m0 0l-3-3m3 3l-3 3M13 14H4m0 0l3-3m-3 3l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {sideCard(other, otherParts, "other")}
      </div>

      <p className="compare-summary mt-5 text-paper-100" aria-live="polite">
        {sentence}
        {daySentence}
      </p>
      <p className="mt-1 text-sm text-paper-400">
        {longest.length > 0
          ? `Shared working hours (${WORK_START_HOUR}:00–${WORK_END_HOUR}:00 in both places): ${formatHour(longest[0].baseHour, 0, hour12)}–${formatHour((longest[longest.length - 1].baseHour + 1) % 24, 0, hour12)} ${baseName === "your time" ? "your time" : `in ${base.label}`}, which is ${formatHour(longest[0].otherHour, longest[0].otherMinute, hour12)}–${formatHour((longest[longest.length - 1].otherHour + 1) % 24, longest[longest.length - 1].otherMinute, hour12)} in ${other.label}${longest[0].otherDayShift > 0 ? " (next day)" : longest[0].otherDayShift < 0 ? " (previous day)" : ""}.`
          : `No shared working hours: ${WORK_START_HOUR}:00–${WORK_END_HOUR}:00 never overlaps in these two places. Early mornings or evenings are the closest fit.`}
      </p>

      <ol className="compare-hours mt-4" aria-label={`Hour by hour, ${base.label} and ${other.label}`}>
        {rows.map((row) => {
          const both = row.baseWorking && row.otherWorking;
          const one = row.baseWorking || row.otherWorking;
          return (
            <li
              key={row.instant}
              className={`compare-hour ${both ? "is-both" : one ? "is-one" : ""} ${row.instant === currentHourStart ? "is-now" : ""}`}
              aria-current={row.instant === currentHourStart ? "time" : undefined}
            >
              <span className="tabular text-paper-100">{formatHour(row.baseHour, 0, hour12)}</span>
              <span className="tabular text-paper-400">
                {formatHour(row.otherHour, row.otherMinute, hour12)}
                {row.otherDayShift !== 0 && <sup>{row.otherDayShift > 0 ? "+1" : "−1"}</sup>}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="compare-legend mt-3 text-xs text-paper-600">
        Top: {base.label}. Bottom: {other.label}. <span className="legend-both">Both working</span> <span className="legend-one">One working</span> +1 / −1 means the next or previous day.
      </p>
    </section>
  );
}
