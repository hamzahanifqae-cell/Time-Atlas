/**
 * Hand-picked city-pair comparison pages (/time-difference/{slug}/). Each pair is chosen for real
 * demand (family, work or business links between the two places) and gets a hand-written intro;
 * every figure on the page is computed from the time zone database at build time.
 *
 * Avoid zones whose rules changed after the build machine's tzdata (e.g. America/Vancouver in 2026):
 * computed dates for them would be wrong.
 */
export interface PairSide {
  /** Country or region name as people search it: "Pakistan", "UK". */
  country: string;
  /** Representative city for the clock. */
  city: string;
  zone: string;
  /** Other zones in the same country worth a line, e.g. US Pacific. */
  others?: { label: string; zone: string }[];
}

export interface Pair {
  slug: string;
  a: PairSide;
  b: PairSide;
  /** One or two hand-written sentences: who needs this comparison and why. */
  intro: string;
  /** Blog guides to link, by post slug. */
  guides: string[];
}

const PK: PairSide = { country: "Pakistan", city: "Karachi", zone: "Asia/Karachi" };
const IN: PairSide = { country: "India", city: "New Delhi", zone: "Asia/Kolkata" };
const BD: PairSide = { country: "Bangladesh", city: "Dhaka", zone: "Asia/Dhaka" };
const UK: PairSide = { country: "UK", city: "London", zone: "Europe/London" };
const AE: PairSide = { country: "UAE", city: "Dubai", zone: "Asia/Dubai" };
const SA: PairSide = { country: "Saudi Arabia", city: "Riyadh", zone: "Asia/Riyadh" };
const JP: PairSide = { country: "Japan", city: "Tokyo", zone: "Asia/Tokyo" };
const CN: PairSide = { country: "China", city: "Beijing", zone: "Asia/Shanghai" };
const PH: PairSide = { country: "Philippines", city: "Manila", zone: "Asia/Manila" };
const SG: PairSide = { country: "Singapore", city: "Singapore", zone: "Asia/Singapore" };
const NG: PairSide = { country: "Nigeria", city: "Lagos", zone: "Africa/Lagos" };
const EG: PairSide = { country: "Egypt", city: "Cairo", zone: "Africa/Cairo" };
const NZ: PairSide = { country: "New Zealand", city: "Auckland", zone: "Pacific/Auckland" };
const US: PairSide = {
  country: "USA",
  city: "New York",
  zone: "America/New_York",
  others: [
    { label: "Chicago (Central)", zone: "America/Chicago" },
    { label: "Denver (Mountain)", zone: "America/Denver" },
    { label: "Los Angeles (Pacific)", zone: "America/Los_Angeles" },
  ],
};
const CA: PairSide = {
  country: "Canada",
  city: "Toronto",
  zone: "America/Toronto",
  others: [
    { label: "Calgary (Mountain)", zone: "America/Edmonton" },
    { label: "Halifax (Atlantic)", zone: "America/Halifax" },
  ],
};
const AU: PairSide = {
  country: "Australia",
  city: "Sydney",
  zone: "Australia/Sydney",
  others: [
    { label: "Brisbane", zone: "Australia/Brisbane" },
    { label: "Perth", zone: "Australia/Perth" },
  ],
};

export const pairs: Pair[] = [
  { slug: "pakistan-uk", a: PK, b: UK, guides: ["pakistan-time-zone", "uk-us-time-difference"], intro: "More than a million people of Pakistani heritage live in the UK, so this is one of the most-checked time gaps in Pakistan: for calling family, for remote work with British clients, and for catching live cricket." },
  { slug: "pakistan-usa", a: PK, b: US, guides: ["pakistan-time-zone", "us-time-zones"], intro: "Pakistan's freelancers and IT teams work with American clients every day, and the gap is big enough that someone is always working at night. The difference also depends on which US coast you mean." },
  { slug: "pakistan-uae", a: PK, b: AE, guides: ["pakistan-time-zone", "uae-dubai-time-zone"], intro: "Over a million Pakistanis work in the UAE. Happily, this is one of the simplest gaps there is: neither country changes its clocks, so it's the same every day of the year." },
  { slug: "pakistan-saudi-arabia", a: PK, b: SA, guides: ["pakistan-time-zone", "saudi-arabia-time-zone"], intro: "Saudi Arabia is home to the largest Pakistani community abroad. With no daylight saving on either side, the gap never moves, which makes regular family calls easy to plan." },
  { slug: "pakistan-canada", a: PK, b: CA, guides: ["pakistan-time-zone", "canada-time-zones"], intro: "Most Pakistani-Canadians live around Toronto, so that's the clock used here. Canada changes its clocks twice a year and Pakistan doesn't, so the gap shifts by an hour with the seasons." },
  { slug: "pakistan-australia", a: PK, b: AU, guides: ["pakistan-time-zone", "australia-time-zones"], intro: "Students and families in Sydney and Melbourne often find this gap confusing, because Australia's summer is Pakistan's winter, and only some Australian states change their clocks." },
  { slug: "india-usa", a: IN, b: US, guides: ["india-time-zone", "us-india-time-difference"], intro: "This is the gap that shapes India's IT and outsourcing industry: Indian teams handing work to American colleagues at the end of the day, and night shifts to cover US business hours." },
  { slug: "india-uk", a: IN, b: UK, guides: ["india-time-zone", "uk-us-time-difference"], intro: "India and the UK share a good chunk of the working day, which is one reason so many British companies run teams in Bengaluru, Pune and Hyderabad." },
  { slug: "india-uae", a: IN, b: AE, guides: ["india-time-zone", "uae-dubai-time-zone"], intro: "Indians are the largest community in the UAE. The gap is a fixed hour and a half all year, since neither country uses daylight saving." },
  { slug: "india-australia", a: IN, b: AU, guides: ["india-time-zone", "australia-time-zones"], intro: "Australia is one of the most popular study destinations for Indian students, and the gap changes during the year because Sydney and Melbourne use daylight saving." },
  { slug: "india-canada", a: IN, b: CA, guides: ["india-time-zone", "canada-time-zones"], intro: "Canada has one of the largest Indian diaspora communities, especially around Toronto and in Brampton, and the half-hour offset makes the maths awkward." },
  { slug: "india-singapore", a: IN, b: SG, guides: ["india-time-zone"], intro: "Singapore is a regional hub for many Indian companies and a big home for Indian professionals. Neither side changes its clocks, so the gap is fixed." },
  { slug: "bangladesh-uk", a: BD, b: UK, guides: ["uk-us-time-difference"], intro: "The UK's Bangladeshi community, much of it in east London and Birmingham, keeps close ties with Sylhet and Dhaka. The gap shifts by an hour when the UK changes its clocks." },
  { slug: "bangladesh-saudi-arabia", a: BD, b: SA, guides: ["saudi-arabia-time-zone"], intro: "Saudi Arabia employs millions of Bangladeshi workers. With no daylight saving in either country, the gap is the same all year." },
  { slug: "uk-usa", a: UK, b: US, guides: ["uk-us-time-difference", "us-time-zones"], intro: "The busiest business route in the world for time-zone maths. The gap is usually five hours to New York, but for a few weeks every spring and autumn it isn't." },
  { slug: "uk-australia", a: UK, b: AU, guides: ["australia-time-zones", "uk-us-time-difference"], intro: "Families split between Britain and Australia know this one well: the two countries change their clocks in opposite directions, so the gap swings by two hours over the year." },
  { slug: "uk-uae", a: UK, b: AE, guides: ["uae-dubai-time-zone", "uk-us-time-difference"], intro: "Dubai is home to a large British expat community and a major business partner. The gap changes only when the UK changes its clocks." },
  { slug: "usa-philippines", a: US, b: PH, guides: ["us-time-zones"], intro: "The Philippines runs much of America's customer service, so this gap decides when millions of people start their working night." },
  { slug: "philippines-uae", a: PH, b: AE, guides: ["uae-dubai-time-zone"], intro: "Hundreds of thousands of Filipinos work in the UAE. Neither country uses daylight saving, so the gap never changes." },
  { slug: "usa-japan", a: US, b: JP, guides: ["japan-time-zone", "us-time-zones", "international-date-line"], intro: "The gap between the US and Japan is wide enough that the two countries are often on different dates, which catches out meeting invites and flight bookings alike." },
  { slug: "usa-china", a: US, b: CN, guides: ["why-china-has-one-time-zone", "us-time-zones"], intro: "Trade between the US and China runs on this gap. China uses one clock for the whole country, while the US spans several zones and changes its clocks twice a year." },
  { slug: "australia-new-zealand", a: AU, b: NZ, guides: ["australia-time-zones", "international-date-line"], intro: "Close neighbours with a surprisingly fiddly gap: both use daylight saving and end it on the same weekend in April, but they start it on different weekends in spring." },
  { slug: "nigeria-uk", a: NG, b: UK, guides: ["uk-us-time-difference"], intro: "The UK has a large Nigerian community, and Lagos and London do a lot of business together. Nigeria doesn't change its clocks, so the gap is zero for half the year." },
  { slug: "egypt-saudi-arabia", a: EG, b: SA, guides: ["saudi-arabia-time-zone", "daylight-saving-time-asia-middle-east"], intro: "Many Egyptians work in Saudi Arabia. Egypt brought back summer time in 2023 while Saudi Arabia doesn't use it, so the gap depends on the season." },
];

export const pairPath = (pair: Pair) => `/time-difference/${pair.slug}/`;
export const pairTitle = (pair: Pair) => `${pair.a.country} and ${pair.b.country} Time Difference`;

/** Pairs shown on the home page. City pages link the rest (see pairsForZone). */
const HOME_PAIR_SLUGS = [
  "pakistan-uk", "pakistan-usa", "pakistan-uae", "pakistan-saudi-arabia",
  "india-usa", "india-uk", "india-uae", "india-australia",
  "uk-usa", "uk-australia", "usa-philippines", "usa-japan",
];
export const homePairs: Pair[] = HOME_PAIR_SLUGS.map((slug) => {
  const pair = pairs.find((p) => p.slug === slug);
  if (!pair) throw new Error(`Unknown home page pair: ${slug}`);
  return pair;
});

const sideHasZone = (side: PairSide, zone: string) => side.zone === zone || (side.others ?? []).some((o) => o.zone === zone);

/** Pairs that involve the country a zone belongs to, e.g. every USA pair for America/Chicago. */
export const pairsForZone = (zone: string): Pair[] => pairs.filter((p) => sideHasZone(p.a, zone) || sideHasZone(p.b, zone));
