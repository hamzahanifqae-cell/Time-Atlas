import { useEffect } from "react";
import { useGeoData } from "../../lib/hooks/useGeoData";
import { initPreferences } from "../../stores/preferences";
import { startClock } from "../../stores/clock";
import HourFormatToggle from "../clock/HourFormatToggle";
import TimeComparison from "./TimeComparison";

/**
 * The time difference calculator for /time-difference/: the same two-city comparison as the
 * homepage (live clocks, hour gap, date change, shared working hours), without the globe.
 */
export default function TimeDifferenceTool() {
  const geo = useGeoData(true);

  useEffect(() => {
    initPreferences();
    startClock();
  }, []);

  if (geo.status === "error") {
    return (
      <p className="rounded-2xl border border-navy-700 bg-navy-800/40 p-5 text-sm text-paper-400">
        Couldn't load the city list. Please reload the page.
      </p>
    );
  }

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <HourFormatToggle />
      </div>
      {geo.status === "ready" ? (
        <TimeComparison citiesById={geo.citiesById} />
      ) : (
        <p className="rounded-2xl border border-navy-700 bg-navy-800/40 p-5 text-sm text-paper-400">
          Loading cities…
        </p>
      )}
    </div>
  );
}
