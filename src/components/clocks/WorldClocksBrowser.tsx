import { cityLocationHints } from "../../lib/geo/display";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@nanostores/react";
import { useGeoData } from "../../lib/hooks/useGeoData";
import { useSelectionAnnouncement } from "../../lib/hooks/useSelectionAnnouncement";
import { $selection, selectCity } from "../../stores/location";
import { $preferences, addSavedCity, initPreferences } from "../../stores/preferences";
import { $referenceInstant, startClock } from "../../stores/clock";
import { getClockParts } from "../../lib/time/format";
import SearchCombobox from "../search/SearchCombobox";
import HourFormatToggle from "../clock/HourFormatToggle";
import ClockCard from "../clock/ClockCard";
import ComparisonTray from "../clock/ComparisonTray";
import type { City, Country } from "../../lib/geo/types";

export default function WorldClocksBrowser() {
  const geo = useGeoData(true);
  const selection = useStore($selection);
  const { savedCityIds, hour12 } = useStore($preferences);
  const instant = useStore($referenceInstant);
  // Live local time for a zone, in the visitor's 12h/24h choice, e.g. "6:32 PM".
  const timeIn = (tz: string) => {
    const p = getClockParts(tz, instant, hour12);
    return p.ampm ? `${p.hm} ${p.ampm}` : p.hm;
  };
  const [activeCountry, setActiveCountry] = useState<string | null>(null);
  const [countryQuery, setCountryQuery] = useState("");
  // Same-time groups show their 12 largest cities until "Show all" is pressed.
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const CHIP_LIMIT = 12;

  useEffect(() => {
    initPreferences();
    startClock();
    // /clocks/?country=RU (from the "more than one time" tiles) opens that country.
    const code = new URLSearchParams(window.location.search).get("country");
    if (code) setActiveCountry(code.toUpperCase());
  }, []);

  // Once the city data has loaded, bring the chosen country into view.
  useEffect(() => {
    if (activeCountry && geo.cities.length && window.location.hash === "#browse") {
      document.getElementById("browse")?.scrollIntoView({ block: "start" });
    }
  }, [activeCountry, geo.cities.length]);

  const countriesSorted = useMemo(
    () => [...geo.countries].sort((a, b) => a.name.localeCompare(b.name)),
    [geo.countries],
  );

  // Country list filtered by the search box: matches any part of the name, ignoring accents and case.
  const countriesShown = useMemo(() => {
    const fold = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    const q = fold(countryQuery);
    if (!q) return countriesSorted;
    return countriesSorted.filter((c) => fold(c.name).includes(q) || c.code.toLowerCase() === q);
  }, [countriesSorted, countryQuery]);

  const citiesForActiveCountry = useMemo(() => {
    if (!activeCountry) return [];
    return [...new Map(geo.cities.filter((c) => c.country === activeCountry).map(city => [city.id, city])).values()].sort((a, b) => b.pop - a.pop);
  }, [activeCountry, geo.cities]);

  // Group cities that show the same time right now (same current UTC offset), so zones such as
  // Australia/Sydney and Australia/Melbourne fall in one group. Largest group first.
  const zoneGroups = useMemo(() => {
    const offsetOf = (tz: string) => {
      const part = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" })
        .formatToParts(new Date())
        .find((p) => p.type === "timeZoneName")?.value;
      return (part || "GMT").replace("GMT", "UTC").replace("-", "−");
    };
    const minutes = (label: string) => {
      const m = label.match(/UTC([+−])(\d+)(?::(\d+))?/);
      return m ? (m[1] === "−" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0)) : 0;
    };
    const groups = new Map<string, City[]>();
    for (const city of citiesForActiveCountry) {
      const key = offsetOf(city.tz);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(city);
    }
    return [...groups.entries()]
      .map(([zone, cities]) => ({ zone, cities }))
      .sort((a, b) => minutes(b.zone) - minutes(a.zone));
  }, [citiesForActiveCountry]);

  const locationHints = useMemo(() => cityLocationHints(citiesForActiveCountry), [citiesForActiveCountry]);

  const activeCountryData: Country | undefined = activeCountry
    ? geo.countriesByCode.get(activeCountry)
    : undefined;

  const selectedCity: City | undefined =
    selection?.type === "city" ? geo.citiesById.get(selection.id) : undefined;
  const selectedCountry: Country | undefined =
    selection?.type === "country" ? geo.countriesByCode.get(selection.code) : undefined;
  const announcement = useSelectionAnnouncement(selectedCity, selectedCountry);

  if (geo.status === "loading") {
    return (
      <p className="text-sm text-paper-600" role="status" aria-live="polite">
        Loading the full city and country index…
      </p>
    );
  }
  if (geo.status === "error") {
    return (
      <div className="rounded-2xl border border-danger-500/40 bg-danger-500/5 p-4" role="alert">
        <p className="text-sm text-danger-400">
          Couldn't load the city and country index
          {geo.error ? ` (${geo.error})` : ""}. The introductory links above still work. You can
          try again without reloading the whole page.
        </p>
        <button
          type="button"
          onClick={() => geo.retry()}
          className="mt-3 rounded-md border border-cyan-600/50 bg-cyan-600/10 px-3 py-1.5 text-sm font-medium text-cyan-400 hover:bg-cyan-600/20"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>

      <div className="rounded-2xl border border-navy-700 bg-navy-800/40 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchCombobox placeholder="Search for a city or country…" />
          <HourFormatToggle />
        </div>
      </div>

      {selectedCity && (
        <div>
          <ClockCard city={selectedCity} />
          <button
            type="button"
            onClick={() => addSavedCity(selectedCity.id)}
            disabled={savedCityIds.includes(selectedCity.id)}
            className="mt-3 rounded-md border border-cyan-600/50 bg-cyan-600/10 px-3 py-1.5 text-sm font-medium text-cyan-400 hover:bg-cyan-600/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savedCityIds.includes(selectedCity.id) ? "Already saved" : "Add to comparison"}
          </button>
        </div>
      )}

      <div id="browse" className="grid scroll-mt-24 gap-6 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Browse by country" className="rounded-2xl border border-navy-700 bg-navy-800/40 p-4">
          <h2 className="px-2 text-sm font-semibold text-paper-100">Browse by country</h2>
          <label className="sr-only" htmlFor="country-filter">Filter countries</label>
          <input
            id="country-filter"
            type="search"
            value={countryQuery}
            onChange={(e) => setCountryQuery(e.target.value)}
            placeholder="Search countries…"
            autoComplete="off"
            className="mt-2 w-full rounded-lg border border-navy-700 bg-navy-900/60 px-3 py-2 text-sm text-paper-100 placeholder:text-paper-600 focus:border-paper-600 focus:outline-none"
          />
          <ul className="mt-2 max-h-[32rem] overflow-y-auto">
            {countriesShown.length === 0 && (
              <li className="px-2 py-1.5 text-sm text-paper-600">No country matches “{countryQuery}”.</li>
            )}
            {countriesShown.map((country) => (
              <li key={country.code}>
                <button
                  type="button"
                  onClick={() => setActiveCountry(country.code)}
                  aria-current={activeCountry === country.code ? "true" : undefined}
                  className={`block w-full rounded-md px-2 py-1.5 text-left text-sm ${
                    activeCountry === country.code
                      ? "bg-navy-700 text-paper-100"
                      : "text-paper-400 hover:bg-navy-700/50 hover:text-paper-100"
                  }`}
                >
                  {country.name}
                  {country.multiZone && (
                    <span className="ml-1.5 text-xs text-paper-600">({country.timezones.length} zones)</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="rounded-2xl border border-navy-700 bg-navy-800/40 p-4">
          {!activeCountryData ? (
            <p className="p-2 text-sm text-paper-600">
              Choose a country on the left to browse its cities, or use search above.
            </p>
          ) : (
            <>
              <h2 className="px-2 text-sm font-semibold text-paper-100">
                {activeCountryData.name}
                {activeCountryData.multiZone && (
                  <span className="ml-2 font-normal text-paper-600">
                    spans {activeCountryData.timezones.length} time zones
                  </span>
                )}
              </h2>
              {citiesForActiveCountry.length === 0 ? (
                <p className="p-2 text-sm text-paper-600">
                  No city in our dataset for this country — see the{" "}
                  <a href="/guide/#coverage" className="underline hover:text-paper-400">
                    coverage notes
                  </a>
                  .
                </p>
              ) : (
                <>
                {zoneGroups.length === 1 && (
                  <p className="mt-1 px-2 text-sm text-paper-400">
                    {activeCountryData.multiZone
                      ? <>Right now every city in {activeCountryData.name} shows the same time: <strong className="text-paper-100">{timeIn(zoneGroups[0].cities[0].tz)}</strong> ({zoneGroups[0].zone}).</>
                      : <>Every city in {activeCountryData.name} shows the same time, <strong className="text-paper-100">{timeIn(zoneGroups[0].cities[0].tz)}</strong> ({zoneGroups[0].zone}): the whole country uses one time zone, {activeCountryData.timezones[0]}.</>}
                  </p>
                )}
                {zoneGroups.map((group) => (
                <section key={group.zone} className="mt-2">
                  {zoneGroups.length > 1 && (
                    <h3 className="mt-3 px-2 text-xs font-semibold uppercase tracking-wide text-paper-400">
                      <span className="text-paper-100">{timeIn(group.cities[0].tz)}</span> · {group.zone}{" "}
                      <span className="font-normal normal-case tracking-normal text-paper-600">
                        · {group.cities.length === 1 ? "1 city" : `same time in these ${group.cities.length} cities`}
                      </span>
                    </h3>
                  )}
                {(() => {
                  // One clock per same-time group (the capital if it is in the group, else the largest
                  // city); every city in the group is listed by name underneath, since they all match.
                  const lead = group.cities.find((c) => c.cap) ?? group.cities[0];
                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => selectCity(lead.id)}
                        className="mt-2 block w-full rounded-lg text-left sm:max-w-md"
                        aria-label={`Show local time in ${lead.name}, ${lead.admin1 || lead.country}`}
                      >
                        <ClockCard city={lead} variant="compact" locationHint={locationHints.get(lead.id)} />
                      </button>
                      {group.cities.length > 1 && (() => {
                        const others = group.cities.filter((c) => c.id !== lead.id);
                        const open = expanded.has(group.zone);
                        const shown = open ? others : others.slice(0, CHIP_LIMIT);
                        const nameCount = new Map<string, number>();
                        for (const c of group.cities) nameCount.set(c.name, (nameCount.get(c.name) ?? 0) + 1);
                        return (
                          <div className="mt-3 rounded-xl border border-navy-700/70 bg-navy-900/30 p-3">
                            <p className="text-xs font-medium text-paper-400">
                              Also on this time{" "}
                              <span className="text-paper-600">
                                · {group.cities.length.toLocaleString()} cities
                              </span>
                            </p>
                            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
                              {shown.map((city) => (
                                <li key={city.id} className="min-w-0">
                                  <button
                                    type="button"
                                    onClick={() => selectCity(city.id)}
                                    title={`${city.name}, ${city.admin1 || city.country}`}
                                    className="block w-full truncate text-left text-sm text-paper-300 hover:text-paper-100 hover:underline"
                                  >
                                    {city.name}
                                    {(nameCount.get(city.name) ?? 0) > 1 && city.admin1 && (
                                      <span className="text-paper-600"> · {city.admin1}</span>
                                    )}
                                  </button>
                                </li>
                              ))}
                            </ul>
                            {others.length > CHIP_LIMIT && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpanded((prev) => {
                                    const next = new Set(prev);
                                    if (next.has(group.zone)) next.delete(group.zone);
                                    else next.add(group.zone);
                                    return next;
                                  })
                                }
                                className="mt-2 text-xs font-medium text-paper-400 underline-offset-2 hover:text-paper-100 hover:underline"
                              >
                                {open ? "Show fewer" : `Show all ${group.cities.length.toLocaleString()} cities`}
                              </button>
                            )}
                          </div>
                        );
                      })()}
                    </>
                  );
                })()}
                </section>
                ))}
                </>
              )}
            </>
          )}
        </div>
      </div>

      <ComparisonTray citiesById={geo.citiesById} />
    </div>
  );
}
