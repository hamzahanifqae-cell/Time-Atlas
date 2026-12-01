import { BLOG_ORIGIN, isBlogBuild } from "../seo/origins";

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

/** Path on the blog host: /{slug}/ */
export function postPath(post: BlogPost): string {
  return `/${post.slug}/`;
}

/** Href for a post card or in-article link. Absolute when rendered on the main site. */
export function postHref(post: BlogPost): string {
  return isBlogBuild() ? postPath(post) : new URL(postPath(post), BLOG_ORIGIN).toString();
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
