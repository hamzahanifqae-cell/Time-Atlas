
export interface BlogPost {
  slug: string;
  /** <title> and social title. */
  title: string;
  /** Visible H1. */
  heading: string;
  /** Meta description and card summary (about 150 characters). */
  description: string;
  category: "Guides" | "Daylight saving" | "Explainers" | "Country guides";
  /** ISO dates. */
  published: string;
  updated: string;
  readMinutes: number;
  /** Section anchors for the contents list, in page order. */
  sections: { id: string; label: string }[];
  /** Slugs of related posts shown at the end. */
  related: string[];
}

export const posts: BlogPost[] = [
  {
    slug: "daylight-saving-time-2027",
    title: "Daylight Saving Time 2027: When Clocks Change Worldwide",
    heading: "Daylight saving time 2027: every clock change",
    description:
      "The 2027 clock change dates for the US, Canada, UK, Europe, Australia, New Zealand and Chile, what's new this year, and the weeks when time gaps shift.",
    category: "Daylight saving",
    published: "2026-12-14",
    updated: "2026-12-14",
    readMinutes: 5,
    sections: [
      { id: "northern", label: "Northern hemisphere dates" },
      { id: "southern", label: "Southern hemisphere dates" },
      { id: "changes", label: "What's different this year" },
      { id: "odd-weeks", label: "The awkward weeks in between" },
      { id: "tips", label: "Getting through the change" },
    ],
    related: ["daylight-saving-time-2026", "countries-that-stopped-daylight-saving-time"],
  },
  {
    slug: "saudi-arabia-time-zone",
    title: "Saudi Arabia Time Zone (AST, UTC+3) Explained",
    heading: "Saudi Arabia's time zone, explained",
    description:
      "Saudi Arabia uses Arabia Standard Time, UTC+3, all year. Gaps to Pakistan, India, the UAE, UK and US, the Friday–Saturday weekend and prayer-time pauses.",
    category: "Country guides",
    published: "2026-12-14",
    updated: "2026-12-14",
    readMinutes: 5,
    sections: [
      { id: "one-zone", label: "One time zone, coast to coast" },
      { id: "no-dst", label: "No daylight saving" },
      { id: "differences", label: "Time difference from Saudi Arabia" },
      { id: "week", label: "The working week and prayer times" },
      { id: "calls", label: "Calling from the UK and US" },
    ],
    related: ["uae-dubai-time-zone", "pakistan-time-zone"],
  },
  {
    slug: "japan-time-zone",
    title: "Japan Time Zone (JST, UTC+9) and Daylight Saving",
    heading: "Japan's time zone, explained",
    description:
      "Japan Standard Time is UTC+9 all year. The Akashi meridian, why Japan dropped daylight saving, the 2018 Olympic plan, and time differences around the world.",
    category: "Country guides",
    published: "2026-12-14",
    updated: "2026-12-14",
    readMinutes: 5,
    sections: [
      { id: "akashi", label: "The meridian through Akashi" },
      { id: "one-zone", label: "One clock for a long country" },
      { id: "dst", label: "Japan and daylight saving" },
      { id: "differences", label: "Time difference from Japan" },
      { id: "visiting", label: "If you're visiting" },
    ],
    related: ["why-china-has-one-time-zone", "jet-lag-east-vs-west"],
  },
  {
    slug: "russia-time-zones",
    title: "Russia's 11 Time Zones and the End of Clock Changes",
    heading: "Russia's eleven time zones",
    description:
      "Russia spans eleven time zones, from Kaliningrad to Kamchatka. Every zone and its gap to Moscow, why Russia dropped daylight saving, and the Moscow-time trains.",
    category: "Country guides",
    published: "2026-12-14",
    updated: "2026-12-14",
    readMinutes: 5,
    sections: [
      { id: "zones", label: "All eleven zones" },
      { id: "dst", label: "How Russia gave up daylight saving" },
      { id: "history", label: "From eleven to nine and back" },
      { id: "railways", label: "The trains that ran on Moscow time" },
      { id: "practical", label: "Working with Russia" },
    ],
    related: ["countries-that-stopped-daylight-saving-time", "europe-time-zones"],
  },
  {
    slug: "jet-lag-east-vs-west",
    title: "Jet Lag: Why Flying East Is Harder Than West",
    heading: "Why jet lag is worse flying east",
    description:
      "Flying east is usually harder on your body clock than flying west. Why that happens, how long recovery takes, and simple ways to use daylight to adjust faster.",
    category: "Guides",
    published: "2026-12-14",
    updated: "2026-12-14",
    readMinutes: 5,
    sections: [
      { id: "why-east", label: "Why east is harder than west" },
      { id: "how-long", label: "How long it takes to adjust" },
      { id: "light", label: "Using light to reset your clock" },
      { id: "tips", label: "Small things that help" },
      { id: "planning", label: "Planning around it" },
    ],
    related: ["schedule-meetings-across-time-zones", "international-date-line"],
  },
  {
    slug: "india-time-zone",
    title: "India Time Zone (IST): Why UTC+5:30 and No Daylight Saving",
    heading: "India's time zone, explained",
    description:
      "India Standard Time is UTC+5:30 all year. Why the half hour, the old Bombay and Calcutta times, the northeast's case for a second zone, and gaps to other countries.",
    category: "Country guides",
    published: "2026-12-11",
    updated: "2026-12-11",
    readMinutes: 6,
    sections: [
      { id: "why-half-hour", label: "Why UTC+5:30?" },
      { id: "history", label: "Bombay time and Calcutta time" },
      { id: "northeast", label: "The northeast problem" },
      { id: "differences", label: "Time difference to other countries" },
      { id: "working-hours", label: "Working hours with the UK and US" },
      { id: "abbreviation", label: "IST and the other ISTs" },
    ],
    related: ["us-india-time-difference", "pakistan-time-zone"],
  },
  {
    slug: "uae-dubai-time-zone",
    title: "UAE Time Zone: Dubai Time (UTC+4) and the Working Week",
    heading: "Dubai and the UAE's time zone",
    description:
      "The UAE uses Gulf Standard Time, UTC+4, with no daylight saving. Gaps to Saudi Arabia, Pakistan, India, the UK and US, and the Saturday–Sunday weekend since 2022.",
    category: "Country guides",
    published: "2026-12-11",
    updated: "2026-12-11",
    readMinutes: 5,
    sections: [
      { id: "gst", label: "Gulf Standard Time, explained" },
      { id: "neighbours", label: "Dubai and its neighbours" },
      { id: "weekend", label: "The working week changed in 2022" },
      { id: "working-hours", label: "Overlap with London and New York" },
    ],
    related: ["pakistan-time-zone", "daylight-saving-time-asia-middle-east"],
  },
  {
    slug: "canada-time-zones",
    title: "Canada Time Zones: All Six Zones and Daylight Saving",
    heading: "Canada's six time zones",
    description:
      "Canada has six time zones, from Pacific to Newfoundland's half-hour zone. Each zone's offset, the 2026 clock changes, and the places that never change their clocks.",
    category: "Country guides",
    published: "2026-12-11",
    updated: "2026-12-14",
    readMinutes: 5,
    sections: [
      { id: "at-a-glance", label: "All six zones at a glance" },
      { id: "newfoundland", label: "Newfoundland's half hour" },
      { id: "daylight-saving", label: "Daylight saving in 2026" },
      { id: "exceptions", label: "The places that don't change" },
      { id: "planning", label: "Planning calls across Canada" },
    ],
    related: ["us-time-zones", "daylight-saving-time-2026"],
  },
  {
    slug: "24-hour-clock",
    title: "24-Hour Clock Explained: Converting Military Time",
    heading: "The 24-hour clock, explained",
    description:
      "How to convert between the 24-hour and 12-hour clock, a full table of every hour, what 00:00 and 24:00 mean, and how military time is said out loud.",
    category: "Explainers",
    published: "2026-12-11",
    updated: "2026-12-11",
    readMinutes: 4,
    sections: [
      { id: "converting", label: "How to convert" },
      { id: "table", label: "Every hour, side by side" },
      { id: "midnight", label: "Midnight, noon and 24:00" },
      { id: "military", label: "How military time is said" },
      { id: "who-uses", label: "Who uses which clock" },
    ],
    related: ["schedule-meetings-across-time-zones", "utc-vs-gmt"],
  },
  {
    slug: "pakistan-time-zone",
    title: "Pakistan Time Zone (PKT): UTC+5, No Daylight Saving",
    heading: "Pakistan's time zone, explained",
    description:
      "Pakistan Standard Time is UTC+5 all year, with no daylight saving since 2009. Time differences with the UK, US, Gulf and India, and shared working hours.",
    category: "Country guides",
    published: "2026-12-10",
    updated: "2026-12-10",
    readMinutes: 5,
    sections: [
      { id: "one-zone", label: "One time zone for the whole country" },
      { id: "daylight-saving", label: "Does Pakistan use daylight saving?" },
      { id: "differences", label: "Time difference to other countries" },
      { id: "working-hours", label: "Working hours with the UK and US" },
      { id: "abbreviation", label: "PKT, PST and other names" },
    ],
    related: ["us-india-time-difference", "daylight-saving-time-asia-middle-east"],
  },
  {
    slug: "uk-us-time-difference",
    title: "UK and US Time Difference: Every US Zone (2026)",
    heading: "The UK and US time difference",
    description:
      "London is 5 hours ahead of New York and 8 ahead of Los Angeles, except for a few weeks each spring and autumn. Every US zone, the 2026 dates, and shared hours.",
    category: "Country guides",
    published: "2026-12-10",
    updated: "2026-12-10",
    readMinutes: 5,
    sections: [
      { id: "table", label: "Difference by US time zone" },
      { id: "odd-weeks", label: "Why it changes for a few weeks" },
      { id: "working-hours", label: "Working hours across the Atlantic" },
      { id: "gmt-bst", label: "GMT, BST and UK time" },
    ],
    related: ["us-time-zones", "utc-vs-gmt"],
  },
  {
    slug: "utc-vs-gmt",
    title: "UTC vs GMT: What's the Difference?",
    heading: "UTC vs GMT: what's the difference?",
    description:
      "UTC is the atomic world time standard; GMT is a time zone the UK uses only in winter. Where each comes from, leap seconds, and which one to write.",
    category: "Explainers",
    published: "2026-12-10",
    updated: "2026-12-10",
    readMinutes: 4,
    sections: [
      { id: "gmt", label: "Where GMT comes from" },
      { id: "utc", label: "What UTC is" },
      { id: "difference", label: "The practical difference" },
      { id: "which-to-use", label: "Which one should you write?" },
    ],
    related: ["time-zone-abbreviations", "uk-us-time-difference"],
  },
  {
    slug: "us-time-zones",
    title: "US Time Zones: All Six Zones and Daylight Saving",
    heading: "US time zones, explained",
    description:
      "Eastern, Central, Mountain and Pacific, plus Alaska and Hawaii: offsets in winter and summer, split states, why Arizona and Hawaii skip daylight saving.",
    category: "Country guides",
    published: "2026-12-10",
    updated: "2026-12-10",
    readMinutes: 5,
    sections: [
      { id: "zones", label: "The six zones of the 50 states" },
      { id: "dst", label: "Daylight saving time in the US" },
      { id: "territories", label: "US territories" },
      { id: "tips", label: "Working across US time zones" },
    ],
    related: ["uk-us-time-difference", "us-india-time-difference"],
  },
  {
    slug: "europe-time-zones",
    title: "Europe Time Zones: WET, CET, EET and Clock Changes",
    heading: "Europe's time zones, explained",
    description:
      "Europe's three main time zones, why the EU changes clocks at one instant, why Spain is on Central European Time, and the countries that never change.",
    category: "Country guides",
    published: "2026-12-10",
    updated: "2026-12-10",
    readMinutes: 5,
    sections: [
      { id: "zones", label: "Winter and summer offsets" },
      { id: "same-moment", label: "One clock change for the continent" },
      { id: "spain", label: "Why Spain is on CET" },
      { id: "no-change", label: "Countries that don't change" },
      { id: "ending", label: "Will the EU stop?" },
    ],
    related: ["countries-that-stopped-daylight-saving-time", "utc-vs-gmt"],
  },
  {
    slug: "countries-that-stopped-daylight-saving-time",
    title: "Countries That Stopped Daylight Saving Time (2026 Update)",
    heading: "Countries that stopped daylight saving time",
    description:
      "Who gave up changing the clocks and when: Morocco and four Canadian provinces in 2026, Paraguay, Mexico, Iran, Turkey, Russia, Brazil and more, with what each kept.",
    category: "Daylight saving",
    published: "2026-12-01",
    updated: "2026-12-01",
    readMinutes: 5,
    sections: [
      { id: "recent", label: "Countries that stopped since 2020" },
      { id: "earlier", label: "Countries that stopped earlier" },
      { id: "summer-or-winter", label: "Summer time or winter time?" },
      { id: "why-stop", label: "Why countries give it up" },
      { id: "came-back", label: "Countries that came back" },
      { id: "still-changing", label: "Where the debate continues" },
    ],
    related: ["daylight-saving-time-asia-middle-east", "daylight-saving-time-2026"],
  },
  {
    slug: "daylight-saving-time-asia-middle-east",
    title: "Daylight Saving Time in Asia and the Middle East",
    heading: "Does Asia use daylight saving time? Country by country",
    description:
      "Does Japan, China, India, Pakistan or Dubai have daylight saving time? A country-by-country answer for Asia and the Middle East, with 2026 dates where clocks change.",
    category: "Daylight saving",
    published: "2026-12-01",
    updated: "2026-12-01",
    readMinutes: 5,
    sections: [
      { id: "table", label: "Every country at a glance" },
      { id: "east-asia", label: "Japan, China and South Korea" },
      { id: "south-asia", label: "India and Pakistan" },
      { id: "gulf", label: "Dubai and Saudi Arabia" },
      { id: "southeast-central", label: "Southeast and Central Asia" },
      { id: "stopped", label: "Turkey, Iran and Jordan" },
      { id: "still-changing", label: "Countries that still change" },
    ],
    related: ["countries-that-stopped-daylight-saving-time", "us-india-time-difference"],
  },
  {
    slug: "time-zone-abbreviations",
    title: "EST vs EDT, GMT vs BST, AEST vs AEDT Explained",
    heading: "Time zone abbreviations explained: EST vs EDT, GMT vs BST, AEST vs AEDT",
    description:
      "What EST, EDT, GMT, BST, CET, AEST and AEDT mean, when each applies in 2026, GMT vs UTC, and abbreviations like IST and CST that mean more than one thing.",
    category: "Explainers",
    published: "2026-12-01",
    updated: "2026-12-01",
    readMinutes: 5,
    sections: [
      { id: "pairs", label: "Why abbreviations come in pairs" },
      { id: "table", label: "The common pairs, with 2026 dates" },
      { id: "north-america", label: "EST vs EDT, PST vs PDT" },
      { id: "gmt-bst", label: "GMT vs BST" },
      { id: "aest-aedt", label: "AEST vs AEDT" },
      { id: "gmt-utc", label: "GMT vs UTC" },
      { id: "ambiguous", label: "Abbreviations with two meanings" },
      { id: "best-practice", label: "How to write a time clearly" },
    ],
    related: ["daylight-saving-time-2026", "australia-time-zones"],
  },
  {
    slug: "schedule-meetings-across-time-zones",
    title: "How to Schedule a Meeting Across Time Zones",
    heading: "How to schedule a meeting across time zones",
    description:
      "Find the hours two cities share, avoid the daylight-saving weeks that move them, and write invites nobody misreads. With overlap tables for common city pairs.",
    category: "Guides",
    published: "2026-12-01",
    updated: "2026-12-01",
    readMinutes: 5,
    sections: [
      { id: "find-overlap", label: "Find the hours you share" },
      { id: "overlap-table", label: "Overlap for common city pairs" },
      { id: "no-overlap", label: "When there is no overlap" },
      { id: "dst-weeks", label: "Watch the daylight-saving weeks" },
      { id: "write-the-invite", label: "Write an invite nobody misreads" },
    ],
    related: ["us-india-time-difference", "daylight-saving-time-2026"],
  },
  {
    slug: "daylight-saving-time-2026",
    title: "Daylight Saving Time 2026: When Clocks Change Worldwide",
    heading: "Daylight saving time 2026: when the clocks change around the world",
    description:
      "Exact 2026 dates and local times when clocks go forward and back in the US, Canada, the UK, the EU, Israel, Egypt, Chile, Australia and New Zealand.",
    category: "Daylight saving",
    published: "2026-12-01",
    updated: "2026-12-01",
    readMinutes: 5,
    sections: [
      { id: "northern", label: "Northern Hemisphere dates" },
      { id: "southern", label: "Southern Hemisphere dates" },
      { id: "gap-changes", label: "Weeks when time gaps change" },
      { id: "no-change", label: "Places that don't change" },
      { id: "how-computed", label: "Where these dates come from" },
    ],
    related: ["schedule-meetings-across-time-zones", "australia-time-zones"],
  },
  {
    slug: "international-date-line",
    title: "The International Date Line Explained",
    heading: "The International Date Line, explained",
    description:
      "Why the date changes in the middle of the Pacific, why the line zigzags, which places see each new day first and last, and how Samoa skipped a whole day.",
    category: "Explainers",
    published: "2026-12-01",
    updated: "2026-12-01",
    readMinutes: 4,
    sections: [
      { id: "why-a-line", label: "Why the world needs a date line" },
      { id: "zigzag", label: "Why the line zigzags" },
      { id: "first-and-last", label: "First and last places to see a new day" },
      { id: "skipped-days", label: "The countries that skipped a day" },
      { id: "crossing", label: "What happens when you cross it" },
    ],
    related: ["why-china-has-one-time-zone", "australia-time-zones"],
  },
  {
    slug: "why-china-has-one-time-zone",
    title: "Why Does China Have Only One Time Zone?",
    heading: "Why does China have only one time zone?",
    description:
      "China spans about five time zones of longitude but runs on Beijing Time, UTC+8. How that happened, what it means in Xinjiang, and how daily life adapts.",
    category: "Explainers",
    published: "2026-12-01",
    updated: "2026-12-01",
    readMinutes: 4,
    sections: [
      { id: "beijing-time", label: "One clock for the whole country" },
      { id: "history", label: "How China got one time zone" },
      { id: "xinjiang", label: "Xinjiang and the two clocks" },
      { id: "daily-life", label: "What it means day to day" },
      { id: "other-countries", label: "Other countries that chose one zone" },
    ],
    related: ["international-date-line", "schedule-meetings-across-time-zones"],
  },
  {
    slug: "us-india-time-difference",
    title: "US and India Time Difference: Overlapping Work Hours",
    heading: "US and India time difference: finding hours that work",
    description:
      "India is 9½ to 13½ hours ahead of the US mainland, depending on the city and season. Exact gaps, meeting-time tables, and when the gap changes.",
    category: "Country guides",
    published: "2026-12-01",
    updated: "2026-12-01",
    readMinutes: 5,
    sections: [
      { id: "the-gap", label: "How far ahead India is" },
      { id: "why-it-changes", label: "Why the gap changes twice a year" },
      { id: "meeting-times", label: "Meeting times that work" },
      { id: "date-change", label: "Today in the US, tomorrow in India" },
      { id: "tips", label: "Tips for teams in both countries" },
    ],
    related: ["schedule-meetings-across-time-zones", "daylight-saving-time-2026"],
  },
  {
    slug: "australia-time-zones",
    title: "Australia Time Zones Explained: States and Daylight Saving",
    heading: "Australia's time zones, explained",
    description:
      "Australia uses three main time zones in winter and five in summer. Every state's offset, who uses daylight saving, and the half-hour and 45-minute exceptions.",
    category: "Country guides",
    published: "2026-12-01",
    updated: "2026-12-01",
    readMinutes: 4,
    sections: [
      { id: "at-a-glance", label: "Every state at a glance" },
      { id: "daylight-saving", label: "Who uses daylight saving" },
      { id: "half-hours", label: "The half-hour and 45-minute zones" },
      { id: "summer-puzzle", label: "Why summer has five zones" },
      { id: "planning", label: "Planning calls with Australia" },
    ],
    related: ["daylight-saving-time-2026", "international-date-line"],
  },
];

export function postBySlug(slug: string): BlogPost | undefined {
  return posts.find((post) => post.slug === slug);
}

/** Path on the main site: /blog/{slug}/ */
export function postPath(post: BlogPost): string {
  return `/blog/${post.slug}/`;
}

/** Href for a post card or in-article link. */
export function postHref(post: BlogPost): string {
  return postPath(post);
}

/** Resolve a related-article href by slug (throws if the slug is unknown). */
export function postHrefForSlug(slug: string): string {
  const post = postBySlug(slug);
  if (!post) throw new Error(`Unknown blog slug: ${slug}`);
  return postHref(post);
}

export function formatPostDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
