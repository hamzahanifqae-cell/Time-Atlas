# TimeAtlas SEO strategy (December 2026)

Site: https://time-atlas.online · Stack: Astro, static build · Blog at `/blog/` (blog.time-atlas.online 301s here)

## Data sources and what is verified

| Source | Status |
|---|---|
| Google Search Console (last 3 months) | **Verified.** Used for all click, impression and position numbers below. |
| Live site crawl (`audit.py`, 55 sitemap URLs) | **Verified.** Run 14 Dec 2026. |
| Google search results for core queries | **Verified** for which competitors appear; not for their traffic. |
| Search volume and keyword difficulty | **Not available yet.** Supermetrics has no Google Ads account connected, and no Ahrefs/Semrush access. Volumes are left blank rather than guessed. Connect Google Ads in Supermetrics to fill them with Keyword Planner data. |
| PageSpeed / Core Web Vitals | **Not measured.** The public PageSpeed API quota was exhausted on the day of the audit; Search Console shows "No data" (not enough traffic yet). |

## 1. Current position (Search Console, last 3 months)

- **6 clicks, 1,224 impressions, CTR 0.5%, average position 24.**
- 55 URLs in the sitemap; no broken internal links; correct canonicals; HTTPS and www redirects correct; one H1 per page; Open Graph and structured data (WebSite, WebApplication, BlogPosting, BreadcrumbList, FAQPage) on every page; real 404 status for missing pages.

| Page | Impressions | Position | Clicks |
|---|---|---|---|
| /daylight-saving/ | 843 | 10.1 | 1 |
| / (home) | 151 | 59.8 | 4 |
| /guide/ | 67 | 37.7 | 1 |
| /time/sydney/ | 56 | 77.2 | 0 |
| /time/mumbai/ | 23 | 63.4 | 0 |
| /time/tokyo/ | 19 | 28.2 | 0 |

**Strongest verified opportunity:** the query cluster "what/which countries don't do/have/observe/use daylight savings", around 10 query variants, all ranking at **position 7.7–10.5**. That's the bottom of page 1 with almost no clicks.

## 2. Competitors

Seen in Google results for "world clock time zone converter", "time difference calculator between cities" and "daylight saving time 2027":

timeanddate.com · time.is · worldtimebuddy.com · zeitverschiebung.net · worldtimeserver.com · everytimezone.com · savvytime.com · thetimezoneconverter.com · timezoneconverter.com · 24timezones.com · planetcalc.com · omnicalculator.com · w3schools.com (tool) · miniwebtool.com · koalendar.com · freetools.textmagic.com · brilliantmaps.com

**What they do well**
- **timeanddate.com and time.is:** one dedicated page per city, per city pair ("time difference London New York") and per year ("DST 2027"). That's huge long-tail coverage, but often a dense, dated design.
- **zeitverschiebung.net:** city-pair pages with a simple answer first.
- **koalendar, textmagic, miniwebtool:** a converter tool plus a short explainer, with weak content depth.

**Where TimeAtlas can win:** narrative explainers with exact, computed figures (shared working hours, DST weeks), clean mobile UX, and topics competitors cover thinly (country guides written for people who work across time zones).

## 3. Keyword targets

Volumes and difficulty are blank until Keyword Planner is connected (see the data sources section). "GSC" means the query is already verified in Search Console.

| Primary keyword | Secondary | Intent | Page | Evidence | Priority |
|---|---|---|---|---|---|
| countries that don't observe daylight saving time | what countries don't do daylight savings; how many countries don't use DST | Informational | /daylight-saving/ | GSC, pos ~10 | **P1** |
| daylight saving time 2027 | when do clocks change 2027; DST 2027 dates | Informational, seasonal | /blog/daylight-saving-time-2027/ (new) | competitors have dedicated pages | **P1** |
| time difference calculator | time zone difference between cities | Tool | /time-difference/ | GSC pos 21.7 | P1 |
| time in tokyo / current time tokyo | japan time now | Navigational | /time/tokyo/ | GSC pos 28 | P2 |
| time in [city] (Sydney, Mumbai, London, Dubai, New York) | current local time | Navigational | /time/[city]/ | GSC pos 42–77 | P2 |
| time zone map / time difference map | world time zones map | Informational | /guide/ | GSC "time difference map" pos 73 | P2 |
| [country] time zone (Pakistan, India, UAE, Saudi, Japan, Canada, Russia) | UTC offset, no DST | Informational | country guides | articles published Dec 2026 | P2 |
| uk us time difference | london new york time difference | Informational | blog | article exists | P2 |
| world clock | world time | Tool | / | GSC pos ~60 | P3 (very competitive) |

## 4. Keyword gap analysis

| Gap | Competitors covering it | TimeAtlas today | Recommended |
|---|---|---|---|
| City-pair pages ("pakistan uk time difference") | timeanddate, zeitverschiebung, time.is | **Built (14 Dec): 24 pairs** at /time-difference/{pair}/ | Each has a hand-written intro, the gap through 2027, an hour-by-hour converter, overlap hours, 2027 clock changes, FAQs (FAQPage schema) and links to city pages and guides. All are linked from /time-difference/. Expand toward 40 pairs using GSC data. **Not** thousands of auto pages, which would be thin content. |
| Yearly DST pages | timeanddate, time.is | 2026 + **2027 (new)** | Keep one per year; refresh every December. |
| "What time is it in X" for big diaspora destinations | everyone | 30 city pages | Add cities only where there's demand (Riyadh, Jeddah, Doha, Toronto exist; consider Manchester, Birmingham, Houston, Kuwait City). |
| Meeting planner by city pair | worldtimebuddy, everytimezone | Comparison tool exists | Optimise /time-difference/ copy for "meeting planner" phrasing. |
| Time-zone explainers (GMT vs UTC, abbreviations, date line) | timeanddate | Covered | Done. Keep updating. |

## 5. Changes made in this round

| Change | Why |
|---|---|
| `/daylight-saving/` title changed to "Countries That Don't Do Daylight Savings (2026 List)", with a 151-character description | Matches the wording people actually search (GSC) and is short enough to show whole (it was 73 characters / 182 characters). |
| City pages: titles changed to "Current Local Time in {City}" | Matches "current time in X" searches; the H1 is unchanged. |
| City pages: descriptions rewritten to ~150 characters, readable rather than technical | 28 descriptions were 170–200 characters and got cut off. |
| New article: **Daylight Saving Time 2027** | Seasonal demand that peaks before March; dates computed from the time-zone database for regions with stable rules. |
| Canada article corrected | British Columbia went to permanent UTC−7 in 2026 (confirmed by the BC government and the IANA tz list). |
| 4 country guides + jet lag article (published and submitted 14 Dec) | Country and diaspora intent. |

**Important technical finding:** the build machine's Node.js has time-zone data **2026a**, which predates BC's change. Anything computed at build time for zones that changed in 2026 (for example Vancouver after November 2026) is out of date. **Fix:** build with a Node.js release that bundles tzdata 2026e or later, and add a build check that fails when `process.versions.tz` is older than the newest rule change you rely on.

## 6. Thirty blog topics

Priority: P1 = next 30 days, P2 = 30–60 days, P3 = later. Intent is informational unless noted. Internal links: always link to the matching city page, the calculator and one related guide.

| # | Title | Primary keyword | Audience | Outline (short) | Links to | P |
|---|---|---|---|---|---|---|
| 1 | Pakistan and UK Time Difference | pakistan uk time difference | UK–Pakistani families, BPO | gap in winter/summer, call windows, Ramadan | /time/london, Pakistan guide | P1 |
| 2 | Pakistan and USA Time Difference | pakistan usa time difference | freelancers | all US zones table, night shifts | US zones guide | P1 |
| 3 | India and UK Time Difference | india uk time difference | IT, families | 4.5/5.5 h, overlap | India guide | P1 |
| 4 | UAE and Pakistan Time Difference | dubai pakistan time | expat workers | 1 h, weekend difference | UAE guide | P1 |
| 5 | Saudi Arabia and India Time Difference | saudi india time difference | expat workers | 2.5 h, prayer times | Saudi guide | P2 |
| 6 | When Do the Clocks Go Back in the UK? | when do clocks go back uk | UK public | 2026/2027 dates, BST/GMT | DST 2027 | P1 (seasonal Oct) |
| 7 | When Do Clocks Spring Forward in the US? | when do clocks change us | US public | dates, states exempt | US zones | P1 (seasonal Mar) |
| 8 | Does Arizona Observe Daylight Saving Time? | arizona daylight saving | travellers | Navajo exception | US zones | P2 |
| 9 | What Time Zone Is Hawaii In? | hawaii time zone | travellers | HST, no DST, gaps | US zones | P2 |
| 10 | Turkey Time Zone (TRT) and Why It Stopped DST | turkey time zone | travellers | 2016 change | stopped-DST list | P2 |
| 11 | Brazil Time Zones Explained | brazil time zones | travellers, business | 4 zones, DST ended 2019 | — | P2 |
| 12 | Mexico Time Zones After DST Ended | mexico time zone | travellers | 2022 law, border towns | US zones | P2 |
| 13 | China Time Zone (CST, UTC+8) | china time zone | business | one zone, Xinjiang time | China article | P3 |
| 14 | Indonesia's Three Time Zones | indonesia time zone | travellers | WIB/WITA/WIT | — | P3 |
| 15 | GMT vs BST: What Time Is It in London? | gmt vs bst | UK, visitors | which applies when | UTC vs GMT | P2 |
| 16 | EST vs CST vs PST: US Time Zones Cheat Sheet | est vs pst | business | quick table | US zones | P2 |
| 17 | How to Convert UTC to Your Local Time | convert utc to local time | devs, gamers | method + examples | UTC vs GMT | P2 |
| 18 | What Is Zulu Time? | zulu time | aviation, military | Z suffix, examples | 24-hour clock | P3 |
| 19 | Best Time to Call Australia From the UK | best time to call australia from uk | families | overlap by season | Australia guide | P2 |
| 20 | Working US Hours From Pakistan or India: A Survival Guide | night shift us clients | remote workers | schedules, health | jet lag | P2 |
| 21 | How Time Zones Work (With a Map) | how do time zones work | students | meridians, politics | /guide/ | P2 |
| 22 | Why Is India 30 Minutes Off? Half-Hour Time Zones | half hour time zones | curious | India, Iran, Newfoundland, Nepal | India guide | P3 |
| 23 | Which Country Has the Most Time Zones? | country with most time zones | trivia | France 12, Russia 11, US | Russia guide | P2 |
| 24 | New Year's Eve Around the World: Who Celebrates First? | first country new year | seasonal (Dec) | Kiribati → Samoa | date line | P1 (seasonal) |
| 25 | Ramadan Timings and Time Zones | ramadan time zones | Muslims abroad | sehri/iftar shifts by longitude | Saudi/Pakistan | P2 (seasonal Feb) |
| 26 | How to Schedule a Webinar for a Global Audience | webinar time zones | marketers | slot picking | meetings guide | P3 |
| 27 | Time Zone Abbreviations List | time zone abbreviations list | general | full A–Z table | abbreviations article | P3 |
| 28 | What Time Zone Is Used in Space / on the ISS? | iss time zone | trivia | GMT/UTC on the ISS | UTC vs GMT | P3 |
| 29 | Daylight Saving Time Pros and Cons | daylight saving pros and cons | students, debaters | health, energy evidence | stopped-DST list | P3 |
| 30 | Sunrise and Sunset Explained: Why Days Get Longer | why days get longer | curious | axial tilt, latitude | home widget | P3 |

## 7. Internal linking strategy

1. **Hub and spoke.** /guide/ and /daylight-saving/ are hubs. Every country guide links to the hub and to its city pages. Every DST article links to /daylight-saving/ and to the current DST-year article.
2. **City pages link out to guides.** Each /time/[city]/ should link to its country guide (e.g. /time/karachi/ → Pakistan time zone). **Not done yet. Next code change.**
3. **Year chaining.** DST 2026 ↔ DST 2027 link to each other. Each December, add the next year's article and point the old one forward.
4. **Home page widgets.** The "Next clock changes" widget should link to the current DST-year article.

## 8. 90-day roadmap

| Weeks | Technical | Content | Measurement |
|---|---|---|---|
| 1–2 | Update Node/tzdata for builds; add city → country-guide links; request indexing for DST 2027 and the retitled /daylight-saving/ | Publish topics 1, 2, 4 (city pairs as articles first) | Baseline: 6 clicks, 1,224 impressions, position 24 |
| 3–4 | Run PageSpeed on home, /time-difference/ and an article; fix anything under 90 on mobile | Topics 3, 6, 24 | /daylight-saving/ CTR above 2% |
| 5–8 | Review the 24 pair pages in GSC; add pairs that show demand (up to about 40) | Topics 5, 7, 15, 16, 19, 23 | Impressions +100% vs baseline |
| 9–12 | Refresh 2026 articles; check the GSC index report; fix "crawled – not indexed" | Topics 8–12, 20, 25 | Clicks 50+/month; 70+ indexed pages; 30+ queries in the top 20 |

**Publishing rhythm:** 2 articles a week, each checked by a human for facts and voice.

**KPIs, tracked monthly in GSC and GA4:** organic clicks, impressions, average position, CTR, indexed pages (Pages report), number of queries in the top 10 and top 20, and engaged sessions from organic search in GA4. Only report numbers that come from those two tools.
