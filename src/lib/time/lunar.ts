/**
 * Approximate sublunar point (the place on Earth with the Moon directly overhead) for a UTC
 * instant. Uses the low-precision lunar series from the Astronomical Almanac (main periodic
 * terms only), which is good to roughly a degree: plenty to place the Moon beside the globe
 * and light its phase, but not an ephemeris for moonrise times.
 */
export interface SublunarPoint {
  lat: number;
  lon: number;
}

const RAD = Math.PI / 180;
const J2000_MS = Date.UTC(2000, 0, 1, 12);

function wrapLon(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

export function getSublunarPoint(epochMs: number): SublunarPoint {
  const d = (epochMs - J2000_MS) / 86_400_000;
  const T = d / 36525;

  // Ecliptic longitude and latitude of the Moon (degrees).
  const lambda =
    218.32 +
    481267.881 * T +
    6.29 * Math.sin((135.0 + 477198.87 * T) * RAD) -
    1.27 * Math.sin((259.3 - 413335.36 * T) * RAD) +
    0.66 * Math.sin((235.7 + 890534.22 * T) * RAD) +
    0.21 * Math.sin((269.9 + 954397.74 * T) * RAD) -
    0.19 * Math.sin((357.5 + 35999.05 * T) * RAD) -
    0.11 * Math.sin((186.5 + 966404.03 * T) * RAD);
  const beta =
    5.13 * Math.sin((93.3 + 483202.02 * T) * RAD) +
    0.28 * Math.sin((228.2 + 960400.89 * T) * RAD) -
    0.28 * Math.sin((318.3 + 6003.15 * T) * RAD) -
    0.17 * Math.sin((217.6 - 407332.21 * T) * RAD);

  // Ecliptic -> equatorial.
  const eps = (23.439 - 0.0000004 * d) * RAD;
  const l = lambda * RAD;
  const b = beta * RAD;
  const ra = Math.atan2(Math.sin(l) * Math.cos(eps) - Math.tan(b) * Math.sin(eps), Math.cos(l));
  const dec = Math.asin(Math.sin(b) * Math.cos(eps) + Math.cos(b) * Math.sin(eps) * Math.sin(l));

  // Greenwich mean sidereal time turns right ascension into a longitude on Earth.
  const gmst = 280.46061837 + 360.98564736629 * d;
  return { lat: dec / RAD, lon: wrapLon(ra / RAD - gmst) };
}
