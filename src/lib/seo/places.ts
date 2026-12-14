import { offsetLabel, SAMPLE_DATES } from "./zoneSamples";

export interface PlaceComparison {
  name: string;
  zone: string;
  href?: string;
}

export interface PlaceFaq {
  question: string;
  answer: string;
}

export interface Place {
  slug: string;
  name: string;
  /** City plus the country or region that distinguishes it. */
  regionLabel: string;
  zone: string;
  /** One sentence naming the place this page is not. */
  notTheSameAs: string;
  /** Why this zone is worth its own page. No clock reading, no fixed "current" offset. */
  explanation: string;
  /** Document title when the default "Time in {place}" title does not match the query. */
  title?: string;
  /** Visible H1 when it should differ from "Time in {place}". */
  heading?: string;
  /** Short line under the explanation that points to the live clock. */
  currentTimeNote?: string;
  comparisons: PlaceComparison[];
  faqs: PlaceFaq[];
}

export const places: Place[] = [
  {
    slug: "london",
    name: "London",
    regionLabel: "London, England",
    zone: "Europe/London",
    notTheSameAs: "This is London, England, not London, Ontario.",
    explanation:
      "London uses Europe/London. In winter that is Greenwich Mean Time at UTC+0, as on 15 January 2026. In summer it is British Summer Time at UTC+1, as on 15 July 2026. The United States starts daylight saving earlier than the UK, so on 15 March 2026 New York is already on Eastern Daylight Time while London is still on GMT. That is why a 09:00 London meeting is 04:00 in New York on the January and July sample dates, but 05:00 in New York on 15 March 2026. London, Ontario, uses America/Toronto and is not this zone.",
    comparisons: [{ name: "New York", zone: "America/New_York", href: "/time/new-york/" }],
    faqs: [
      {
        question: "Does London observe daylight saving time?",
        answer:
          "Yes. Europe/London is on Greenwich Mean Time, UTC+0, in winter and British Summer Time, UTC+1, in summer. The table on this page lists the offset at noon UTC on three dates in 2026. It is not a live clock.",
      },
      {
        question: "Why is the London–New York gap different in March?",
        answer:
          "The US and the UK change clocks on different weekends. On 15 March 2026, America/New_York is already on daylight saving while Europe/London is still on GMT, so New York is four hours behind London. On the January and July sample dates the gap is five hours.",
      },
      {
        question: "Is this the time in London, Ontario?",
        answer:
          "No. London, Ontario, Canada, uses America/Toronto, the same IANA zone as Toronto. This page is London, England.",
      },
    ],
  },
  {
    slug: "new-york",
    name: "New York",
    regionLabel: "New York City, United States",
    zone: "America/New_York",
    notTheSameAs: "This is New York City, not York, England.",
    explanation:
      "New York City uses America/New_York. In winter that is Eastern Standard Time at UTC−5, as on 15 January 2026. In summer it is Eastern Daylight Time at UTC−4, as on 15 March and 15 July 2026. Tokyo does not change clocks, so the New York–Tokyo gap is 14 hours on the January sample and 13 hours on the July sample. A 09:00 New York morning is still the previous evening in Tokyo on those dates. York, England, uses Europe/London, not America/New_York.",
    comparisons: [
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "Tokyo", zone: "Asia/Tokyo", href: "/time/tokyo/" },
    ],
    faqs: [
      {
        question: "Does New York observe daylight saving time?",
        answer:
          "Yes. America/New_York uses Eastern Standard Time, UTC−5, in winter and Eastern Daylight Time, UTC−4, in summer. Hawaii and most of Arizona do not follow that change. The table lists sample dates, not the current minute.",
      },
      {
        question: "Which New York is this?",
        answer:
          "New York City, United States, in the America/New_York zone. It is not York, England, which uses Europe/London.",
      },
    ],
  },
  {
    slug: "los-angeles",
    name: "Los Angeles",
    regionLabel: "Los Angeles, United States",
    zone: "America/Los_Angeles",
    notTheSameAs: "This is Los Angeles, California, in Pacific Time, not a city outside that zone.",
    explanation:
      "Los Angeles uses America/Los_Angeles. In winter that is Pacific Standard Time at UTC−8, as on 15 January 2026. In summer it is Pacific Daylight Time at UTC−7, as on 15 March and 15 July 2026. New York stays three hours ahead on those three dates, because both US zones change clocks on the same morning. Honolulu uses Pacific/Honolulu and does not observe daylight saving, so a 09:00 Los Angeles meeting is 07:00 in Honolulu on 15 January 2026 and 06:00 in Honolulu on 15 July 2026.",
    comparisons: [
      { name: "New York", zone: "America/New_York", href: "/time/new-york/" },
      { name: "Honolulu", zone: "Pacific/Honolulu" },
    ],
    faqs: [
      {
        question: "What time zone is Los Angeles in?",
        answer:
          "Los Angeles uses America/Los_Angeles. That is Pacific Standard Time, UTC−8, in winter and Pacific Daylight Time, UTC−7, in summer. Use the sample table on this page, then the world clock for the current time.",
      },
      {
        question: "Is Los Angeles three hours behind New York all year?",
        answer:
          "On the January, March, and July sample dates used here, yes, because both zones change clocks on the same US morning. The gap with Honolulu changes: two hours in January and three hours in July, because Hawaii does not observe daylight saving.",
      },
    ],
  },
  {
    slug: "dubai",
    name: "Dubai",
    regionLabel: "Dubai, United Arab Emirates",
    zone: "Asia/Dubai",
    notTheSameAs: "This is Dubai, United Arab Emirates, not a city outside Asia/Dubai.",
    explanation:
      "Dubai uses Asia/Dubai at UTC+4 all year and does not observe daylight saving. London does move: on 15 January 2026 a 09:00 Dubai meeting is 05:00 in London, and on 15 July 2026 the same local hour is 06:00 in London because London is on British Summer Time. The Gulf pattern of staying on one offset is why the gap changes only when the other city changes clocks.",
    comparisons: [{ name: "London", zone: "Europe/London", href: "/time/london/" }],
    faqs: [
      {
        question: "Does Dubai observe daylight saving time?",
        answer:
          "No. Asia/Dubai stays at UTC+4 all year. When London starts British Summer Time, the gap between them changes because London moved, not Dubai.",
      },
      {
        question: "How do I see the current time in Dubai?",
        answer:
          "Search Dubai on the world clock. This page only lists offsets for three sample dates so the HTML does not freeze a clock reading that would immediately be wrong.",
      },
    ],
  },
  {
    slug: "mumbai",
    name: "Mumbai",
    regionLabel: "Mumbai, India",
    zone: "Asia/Kolkata",
    notTheSameAs: "This is Mumbai, Maharashtra. Delhi uses the same Indian time zone.",
    explanation:
      "Mumbai uses Asia/Kolkata, India Standard Time, at UTC+5:30 all year. India does not observe daylight saving, so the half hour never disappears. Delhi uses this same zone; a separate Delhi page would repeat these rules. A 09:00 Mumbai meeting is 03:30 in London on 15 January 2026 and 04:30 in London on 15 July 2026, because only London moves for British Summer Time.",
    comparisons: [{ name: "London", zone: "Europe/London", href: "/time/london/" }],
    faqs: [
      {
        question: "Does Mumbai observe daylight saving time?",
        answer:
          "No. India stays on India Standard Time, UTC+5:30, all year. There is no seasonal clock change in Mumbai or Delhi.",
      },
      {
        question: "Why is Mumbai not a whole number of hours from UTC?",
        answer:
          "Asia/Kolkata is defined as five hours and thirty minutes ahead of UTC. The world clock uses that IANA zone rather than rounding to UTC+5 or UTC+6.",
      },
    ],
  },
  {
    slug: "tokyo",
    name: "Tokyo",
    regionLabel: "Tokyo, Japan",
    zone: "Asia/Tokyo",
    notTheSameAs: "This is Tokyo, Japan, in Asia/Tokyo, not a city outside Japan Standard Time.",
    explanation:
      "Tokyo uses Asia/Tokyo, Japan Standard Time, at UTC+9 all year and does not observe daylight saving. The gap with New York is 14 hours on 15 January 2026 and 13 hours on 15 July 2026, because only New York moves. A 09:00 Tokyo morning is 19:00 on 14 January 2026 in New York, and 20:00 on 14 July 2026 in New York. The time difference page also walks through a New York evening that is already the next calendar date in Tokyo.",
    comparisons: [{ name: "New York", zone: "America/New_York", href: "/time/new-york/" }],
    faqs: [
      {
        question: "Does Tokyo observe daylight saving time?",
        answer:
          "No. Japan stays on Japan Standard Time, UTC+9, all year. South Korea and China do not switch clocks either, but they are different zones. China uses a single UTC+8 zone.",
      },
      {
        question: "Can it be tomorrow in Tokyo when it is still today in New York?",
        answer:
          "Yes. Tokyo is many hours ahead of New York, so the calendar date changes there first. On 15 January 2026, 22:00 in New York is already 12:00 on 16 January 2026 in Tokyo.",
      },
    ],
  },
  {
    slug: "sydney",
    name: "Sydney",
    regionLabel: "Sydney, Australia",
    zone: "Australia/Sydney",
    notTheSameAs: "This is Sydney, New South Wales, not Sydney, Nova Scotia.",
    title: "Sydney Time Zone: AEST or AEDT?",
    heading: "Sydney time zone: AEST or AEDT?",
    currentTimeNote:
      "For the current time, search Sydney on the world clock. That clock uses your device's time and Australia/Sydney, so today shows AEST or AEDT. The dates below are examples, not the live minute.",
    explanation:
      "Sydney's time zone is Australia/Sydney. In the southern winter the IANA abbreviation is AEST, Australian Eastern Standard Time, at UTC+10, as on 15 July 2026. In the southern summer it is AEDT, Australian Eastern Daylight Time, at UTC+11, as on 15 January 2026. Brisbane, Queensland, uses Australia/Brisbane and does not observe daylight saving. Sydney is one hour ahead of Brisbane on the January date and level with Brisbane on the July date. Sydney, Nova Scotia, is in Canada and is not this zone.",
    comparisons: [
      { name: "Brisbane", zone: "Australia/Brisbane" },
      { name: "New York", zone: "America/New_York", href: "/time/new-york/" },
    ],
    faqs: [
      {
        question: "Is Sydney AEST or AEDT?",
        answer:
          "Both, in different seasons. Australia/Sydney uses AEST, UTC+10, in the southern winter, and AEDT, UTC+11, in the southern summer. On 15 July 2026 the offset is UTC+10. On 15 January 2026 it is UTC+11.",
      },
      {
        question: "What is Sydney's UTC offset in summer and winter?",
        answer:
          "At 12:00 UTC on 15 January 2026, Australia/Sydney is UTC+11. At 12:00 UTC on 15 July 2026, it is UTC+10. January is daylight saving there. July is standard time.",
      },
      {
        question: "Does Sydney observe daylight saving time?",
        answer:
          "Yes. New South Wales, where Sydney is, moves clocks for its summer. Queensland, including Brisbane, does not. The table compares Australia/Sydney with Australia/Brisbane on the sample dates.",
      },
      {
        question: "Is Sydney two hours ahead of Brisbane in summer?",
        answer:
          "No. The difference is one hour while Sydney is on daylight saving, and zero hours when both are on standard time. The comparison lines on this page are calculated from those zones.",
      },
    ],
  },
  {
    slug: "karachi",
    name: "Karachi",
    regionLabel: "Karachi, Pakistan",
    zone: "Asia/Karachi",
    notTheSameAs: "Pakistan has one time zone, so Karachi shows the same time as Lahore, Islamabad and Peshawar.",
    explanation:
      "Karachi uses Asia/Karachi, Pakistan Standard Time, at UTC+5 on all three sample dates in 2026: Pakistan does not use daylight saving. It tried moving clocks forward in the summers of 2002, 2008 and 2009 to ease electricity demand and then stopped. Because Karachi never changes, its gap with London shrinks from five hours in January to four hours in July, when the UK moves to British Summer Time. Karachi is also half an hour behind India, which sits on UTC+5:30, all year.",
    comparisons: [
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "Dubai", zone: "Asia/Dubai", href: "/time/dubai/" },
      { name: "Mumbai", zone: "Asia/Kolkata", href: "/time/mumbai/" },
    ],
    faqs: [
      { question: "Does Karachi have daylight saving time?", answer: "No. Asia/Karachi stays on Pakistan Standard Time, UTC+5, all year. Pakistan last used daylight saving in 2009." },
      { question: "Is Karachi on the same time as Lahore and Islamabad?", answer: "Yes. All of Pakistan uses one time zone, Asia/Karachi, so every city shows the same clock time." },
      { question: "Why is Karachi 30 minutes behind India?", answer: "India Standard Time is UTC+5:30 and Pakistan Standard Time is UTC+5. Neither country changes clocks, so the half-hour gap stays the same all year." },
    ],
  },
  {
    slug: "paris",
    name: "Paris",
    regionLabel: "Paris, France",
    zone: "Europe/Paris",
    notTheSameAs: "This is Paris, France, not Paris, Texas, which is on US Central time.",
    explanation:
      "Paris uses Europe/Paris, Central European Time: UTC+1 in winter, as on 15 January and 15 March 2026, and Central European Summer Time, UTC+2, in summer, as on 15 July 2026. France sits mostly level with the UK on the map but has been an hour ahead of it since 1940, which is why summer sunsets in western France come close to 22:00. The whole EU changes clocks at the same instant, so Paris stays exactly one hour ahead of London all year.",
    comparisons: [
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "New York", zone: "America/New_York", href: "/time/new-york/" },
    ],
    faqs: [
      { question: "Is Paris CET or CEST?", answer: "Both, by season. Europe/Paris is CET, UTC+1, in winter and CEST, UTC+2, from the last Sunday in March to the last Sunday in October." },
      { question: "Is Paris always one hour ahead of London?", answer: "Yes. The UK and France change clocks at the same moment, so the one-hour gap never changes." },
      { question: "Is this the time in Paris, Texas?", answer: "No. Paris, Texas, uses America/Chicago. This page is Paris, France." },
    ],
  },
  {
    slug: "singapore",
    name: "Singapore",
    regionLabel: "Singapore",
    zone: "Asia/Singapore",
    notTheSameAs: "Singapore is both a city and a country, with a single time zone.",
    explanation:
      "Singapore uses Asia/Singapore at UTC+8 on all three sample dates in 2026, with no daylight saving. By longitude it lies closer to UTC+7, but since 1982 it has kept the same clock as Malaysia and, in practice, Hong Kong, Shanghai and Perth, which helps business across the region. The early clock means sunrise is around 07:00 all year and sunset around 19:00, with little change between seasons this close to the equator.",
    comparisons: [
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "Sydney", zone: "Australia/Sydney", href: "/time/sydney/" },
      { name: "Mumbai", zone: "Asia/Kolkata", href: "/time/mumbai/" },
    ],
    faqs: [
      { question: "Does Singapore use daylight saving time?", answer: "No. Asia/Singapore is UTC+8 all year." },
      { question: "Is Singapore the same time as Hong Kong and Beijing?", answer: "Yes. Asia/Singapore, Asia/Hong_Kong and Asia/Shanghai are all UTC+8 with no clock changes." },
      { question: "Why is Singapore on UTC+8?", answer: "Singapore moved from UTC+7:30 to UTC+8 at the start of 1982 to match Malaysia, which had unified its own time zones." },
    ],
  },
  {
    slug: "hong-kong",
    name: "Hong Kong",
    regionLabel: "Hong Kong",
    zone: "Asia/Hong_Kong",
    notTheSameAs: "Hong Kong has its own IANA zone, Asia/Hong_Kong, though it shows the same time as mainland China.",
    explanation:
      "Hong Kong uses Asia/Hong_Kong, Hong Kong Time, at UTC+8 on all three sample dates in 2026. It used summer time for decades and last changed clocks in 1979. Because Hong Kong does not change and Europe and North America do, its gap with London is eight hours in January and seven in July, and its gap with New York is thirteen hours in winter and twelve in summer.",
    comparisons: [
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "New York", zone: "America/New_York", href: "/time/new-york/" },
      { name: "Singapore", zone: "Asia/Singapore", href: "/time/singapore/" },
    ],
    faqs: [
      { question: "Does Hong Kong have daylight saving time?", answer: "No. Hong Kong stopped using summer time after 1979 and stays on UTC+8." },
      { question: "Is Hong Kong the same time as Beijing?", answer: "Yes. Asia/Hong_Kong and Asia/Shanghai are both UTC+8 all year." },
      { question: "What is HKT?", answer: "HKT is the abbreviation for Hong Kong Time, UTC+8." },
    ],
  },
  {
    slug: "beijing",
    name: "Beijing",
    regionLabel: "Beijing, China",
    zone: "Asia/Shanghai",
    notTheSameAs: "Beijing Time is set by the IANA zone Asia/Shanghai, which covers the whole country.",
    explanation:
      "Beijing uses China Standard Time, which the IANA database files under Asia/Shanghai, at UTC+8 on all three sample dates in 2026. China has one official time zone for a country that spans about five hours of sun time, so in far-western Xinjiang the sun rises close to 10:00 in winter on Beijing Time. Many people there also use an unofficial local time two hours behind, listed in IANA as Asia/Urumqi. China tried daylight saving from 1986 to 1991.",
    comparisons: [
      { name: "Tokyo", zone: "Asia/Tokyo", href: "/time/tokyo/" },
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "New York", zone: "America/New_York", href: "/time/new-york/" },
    ],
    faqs: [
      { question: "Why is Beijing's time zone called Asia/Shanghai?", answer: "IANA zones are named after the most populous city in the zone, which was Shanghai when the database was set up. It is the same China Standard Time used in Beijing." },
      { question: "Does China have only one time zone?", answer: "Officially yes, UTC+8 everywhere. In Xinjiang an unofficial local time two hours behind is also used." },
      { question: "Is Beijing one hour behind Tokyo?", answer: "Yes. Japan is UTC+9 and China UTC+8, and neither changes clocks." },
    ],
  },
  {
    slug: "toronto",
    name: "Toronto",
    regionLabel: "Toronto, Canada",
    zone: "America/Toronto",
    notTheSameAs: "This is Toronto, Ontario; London, Ontario, and Ottawa use the same zone.",
    explanation:
      "Toronto uses America/Toronto, Eastern Time: UTC−5 in winter, as on 15 January 2026, and UTC−4 on daylight saving, as on 15 March and 15 July 2026. Canada follows the US dates, the second Sunday in March and the first Sunday in November, so Toronto always matches New York. Not all of Canada does the same: most of Saskatchewan never changes its clocks, and Newfoundland runs half an hour ahead of Atlantic time.",
    comparisons: [
      { name: "New York", zone: "America/New_York", href: "/time/new-york/" },
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "Mumbai", zone: "Asia/Kolkata", href: "/time/mumbai/" },
    ],
    faqs: [
      { question: "Is Toronto the same time as New York?", answer: "Yes. America/Toronto and America/New_York change clocks on the same dates, so they always match." },
      { question: "When does Toronto change its clocks?", answer: "On the second Sunday in March and the first Sunday in November, at 02:00 local time, like the US." },
      { question: "Does all of Canada use daylight saving?", answer: "No. Most of Saskatchewan stays on Central Standard Time all year, and a few other communities also opt out." },
    ],
  },
  {
    slug: "chicago",
    name: "Chicago",
    regionLabel: "Chicago, Illinois",
    zone: "America/Chicago",
    notTheSameAs: "Chicago gives its name to the IANA zone for US Central time, used from Texas to Minnesota.",
    explanation:
      "Chicago uses America/Chicago, Central Time: CST, UTC−6, in winter, as on 15 January 2026, and CDT, UTC−5, on daylight saving, as on 15 March and 15 July 2026. Chicago is always one hour behind New York and two hours ahead of Los Angeles. Its gap with London is six hours most of the year but five in the spring and autumn weeks when the US has changed clocks and the UK has not.",
    comparisons: [
      { name: "New York", zone: "America/New_York", href: "/time/new-york/" },
      { name: "Los Angeles", zone: "America/Los_Angeles", href: "/time/los-angeles/" },
      { name: "London", zone: "Europe/London", href: "/time/london/" },
    ],
    faqs: [
      { question: "Is Chicago CST or CDT?", answer: "CST, UTC−6, in winter and CDT, UTC−5, from the second Sunday in March to the first Sunday in November." },
      { question: "How far is Chicago from New York?", answer: "One hour behind, all year, since both change clocks on the same dates." },
      { question: "Which states use Chicago's time zone?", answer: "Central time covers Illinois, Texas (except El Paso), Minnesota, Louisiana, Wisconsin and others, plus parts of several split states." },
    ],
  },
  {
    slug: "riyadh",
    name: "Riyadh",
    regionLabel: "Riyadh, Saudi Arabia",
    zone: "Asia/Riyadh",
    notTheSameAs: "All of Saudi Arabia, including Jeddah, Makkah and Madinah, uses this one time.",
    explanation:
      "Riyadh uses Asia/Riyadh, Arabia Standard Time, at UTC+3 on all three sample dates in 2026, with no daylight saving. Kuwait, Bahrain, Qatar, Iraq and Yemen use the same offset. The UAE and Oman, just to the east, are one hour ahead on UTC+4. Because Riyadh never changes, it is three hours ahead of London in winter and two in summer.",
    comparisons: [
      { name: "Dubai", zone: "Asia/Dubai", href: "/time/dubai/" },
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "Karachi", zone: "Asia/Karachi", href: "/time/karachi/" },
    ],
    faqs: [
      { question: "Does Saudi Arabia have daylight saving time?", answer: "No. Asia/Riyadh is UTC+3 all year." },
      { question: "Is Riyadh one hour behind Dubai?", answer: "Yes. Dubai is UTC+4 and Riyadh UTC+3, and neither changes clocks." },
      { question: "Are Makkah and Jeddah on Riyadh time?", answer: "Yes. Saudi Arabia has a single time zone." },
    ],
  },
  {
    slug: "istanbul",
    name: "Istanbul",
    regionLabel: "Istanbul, Turkey",
    zone: "Europe/Istanbul",
    notTheSameAs: "Turkey has one time zone, so Istanbul matches Ankara and Izmir.",
    explanation:
      "Istanbul uses Europe/Istanbul at UTC+3 on all three sample dates in 2026. Turkey changed clocks like the EU until 2016, when it decided to stay on its summer time permanently. The result is that Turkey is two hours ahead of Paris in winter but only one hour ahead in summer, and the same as Moscow and Riyadh all year. Winter mornings in Istanbul are dark until after 08:00.",
    comparisons: [
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "Paris", zone: "Europe/Paris", href: "/time/paris/" },
      { name: "Dubai", zone: "Asia/Dubai", href: "/time/dubai/" },
    ],
    faqs: [
      { question: "Does Turkey have daylight saving time?", answer: "No, not since 2016. Europe/Istanbul stays on UTC+3 all year." },
      { question: "Is Istanbul the same time as Moscow?", answer: "Yes. Both are UTC+3 all year." },
      { question: "How far ahead of London is Istanbul?", answer: "Three hours in winter and two in summer, because only the UK changes clocks." },
    ],
  },
  {
    slug: "moscow",
    name: "Moscow",
    regionLabel: "Moscow, Russia",
    zone: "Europe/Moscow",
    notTheSameAs: "Moscow time is one of eleven Russian time zones; it is the reference for trains and the capital.",
    explanation:
      "Moscow uses Europe/Moscow at UTC+3 on all three sample dates in 2026. Russia stopped changing clocks in 2011 by staying on summer time, found the dark winter mornings unpopular, and in October 2014 moved back to UTC+3 permanently. Russia spans eleven time zones, from UTC+2 in Kaliningrad to UTC+12 in Kamchatka, but long-distance trains and airline timetables have traditionally been printed in Moscow time.",
    comparisons: [
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "Istanbul", zone: "Europe/Istanbul", href: "/time/istanbul/" },
      { name: "Beijing", zone: "Asia/Shanghai", href: "/time/beijing/" },
    ],
    faqs: [
      { question: "Does Moscow change its clocks?", answer: "No. Europe/Moscow has been UTC+3 all year since October 2014." },
      { question: "How many time zones does Russia have?", answer: "Eleven, from UTC+2 in Kaliningrad to UTC+12 in Kamchatka." },
      { question: "Is Moscow the same time as Istanbul?", answer: "Yes. Both are UTC+3 all year." },
    ],
  },
  {
    slug: "cairo",
    name: "Cairo",
    regionLabel: "Cairo, Egypt",
    zone: "Africa/Cairo",
    notTheSameAs: "Egypt has one time zone, so Cairo matches Alexandria and Sharm el-Sheikh.",
    explanation:
      "Cairo uses Africa/Cairo, Eastern European Time: UTC+2 in winter, as on 15 January and 15 March 2026, and UTC+3 in summer, as on 15 July 2026. Egypt stopped daylight saving after 2014 and brought it back in 2023, now moving clocks forward on the last Friday in April and back on the last Thursday in October. Those dates differ from Europe's, so the gap between Cairo and Athens changes for a few weeks each year.",
    comparisons: [
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "Riyadh", zone: "Asia/Riyadh", href: "/time/riyadh/" },
      { name: "Dubai", zone: "Asia/Dubai", href: "/time/dubai/" },
    ],
    faqs: [
      { question: "Does Egypt have daylight saving time?", answer: "Yes, again since 2023. Africa/Cairo moves to UTC+3 from the last Friday in April to the last Thursday in October." },
      { question: "Is Cairo the same time as Riyadh?", answer: "In summer, yes, both UTC+3. In winter Cairo is UTC+2, one hour behind Riyadh." },
      { question: "Why did Egypt bring back daylight saving?", answer: "The government reintroduced it in 2023 to save energy, after several years without it." },
    ],
  },
  {
    slug: "sao-paulo",
    name: "São Paulo",
    regionLabel: "São Paulo, Brazil",
    zone: "America/Sao_Paulo",
    notTheSameAs: "Brasília, Rio de Janeiro and most of Brazil's population share São Paulo's time zone.",
    explanation:
      "São Paulo uses America/Sao_Paulo, Brasília Time, at UTC−3 on all three sample dates in 2026. Brazil abolished daylight saving in 2019, so the clock no longer changes in the southern summer. Brazil has four time zones in total, from UTC−2 on Atlantic islands such as Fernando de Noronha to UTC−5 in Acre. Because São Paulo is fixed and New York changes, São Paulo is two hours ahead of New York in January and one hour ahead in July.",
    comparisons: [
      { name: "New York", zone: "America/New_York", href: "/time/new-york/" },
      { name: "London", zone: "Europe/London", href: "/time/london/" },
    ],
    faqs: [
      { question: "Does São Paulo have daylight saving time?", answer: "No, not since 2019. America/Sao_Paulo is UTC−3 all year." },
      { question: "How many time zones does Brazil have?", answer: "Four, from UTC−2 to UTC−5. Most people live on Brasília Time, UTC−3." },
      { question: "Is São Paulo the same time as Rio de Janeiro?", answer: "Yes. Both use Brasília Time, UTC−3." },
    ],
  },
  {
    slug: "johannesburg",
    name: "Johannesburg",
    regionLabel: "Johannesburg, South Africa",
    zone: "Africa/Johannesburg",
    notTheSameAs: "South Africa has one time zone, so Johannesburg matches Cape Town and Durban.",
    explanation:
      "Johannesburg uses Africa/Johannesburg, South African Standard Time, at UTC+2 on all three sample dates in 2026, with no daylight saving. South Africa, Lesotho and Eswatini share this time. In the northern winter Johannesburg is two hours ahead of London, and in the northern summer only one, because the UK changes clocks and South Africa does not. That makes Johannesburg one of the easiest places to work with from Europe.",
    comparisons: [
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "Dubai", zone: "Asia/Dubai", href: "/time/dubai/" },
    ],
    faqs: [
      { question: "Does South Africa have daylight saving time?", answer: "No. Africa/Johannesburg is UTC+2 all year." },
      { question: "Is Cape Town the same time as Johannesburg?", answer: "Yes. South Africa has a single time zone." },
      { question: "How far ahead of London is Johannesburg?", answer: "Two hours in the northern winter and one hour in the northern summer." },
    ],
  },
  {
    slug: "auckland",
    name: "Auckland",
    regionLabel: "Auckland, New Zealand",
    zone: "Pacific/Auckland",
    notTheSameAs: "All of mainland New Zealand shares this zone; the Chatham Islands are 45 minutes ahead.",
    explanation:
      "Auckland uses Pacific/Auckland: New Zealand Daylight Time, UTC+13, in the southern summer, as on 15 January and 15 March 2026, and New Zealand Standard Time, UTC+12, in winter, as on 15 July 2026. New Zealand moves its clocks forward on the last Sunday in September and back on the first Sunday in April, the opposite season to Europe. In January Auckland is 13 hours ahead of London, among the first major cities to see each new day.",
    comparisons: [
      { name: "Sydney", zone: "Australia/Sydney", href: "/time/sydney/" },
      { name: "London", zone: "Europe/London", href: "/time/london/" },
      { name: "Los Angeles", zone: "America/Los_Angeles", href: "/time/los-angeles/" },
    ],
    faqs: [
      { question: "Is Auckland NZST or NZDT?", answer: "NZDT, UTC+13, from late September to early April, and NZST, UTC+12, the rest of the year." },
      { question: "How far ahead of Sydney is Auckland?", answer: "Usually two hours. For a short time around the April and September/October changes it can be one or three hours, because the two countries change on different dates." },
      { question: "Is Wellington the same time as Auckland?", answer: "Yes. Mainland New Zealand has one time zone." },
    ],
  },
  {
    slug: "dhaka",
    name: "Dhaka",
    regionLabel: "Dhaka, Bangladesh",
    zone: "Asia/Dhaka",
    notTheSameAs: "Bangladesh has one time zone, so Dhaka matches Chittagong and Sylhet.",
    explanation:
      "Dhaka uses Asia/Dhaka, Bangladesh Standard Time, at UTC+6 on all three sample dates in 2026, with no daylight saving. Bangladesh tried summer time once, from June to December 2009, to cut power shortages. Dhaka is half an hour ahead of India and one hour ahead of Pakistan, which makes the three neighbouring countries sit on three different clocks within ninety minutes.",
    comparisons: [
      { name: "Mumbai", zone: "Asia/Kolkata", href: "/time/mumbai/" },
      { name: "Karachi", zone: "Asia/Karachi", href: "/time/karachi/" },
      { name: "London", zone: "Europe/London", href: "/time/london/" },
    ],
    faqs: [
      { question: "Does Bangladesh have daylight saving time?", answer: "No. Asia/Dhaka is UTC+6 all year. Bangladesh used summer time only in 2009." },
      { question: "How far ahead of India is Dhaka?", answer: "Thirty minutes. India is UTC+5:30 and Bangladesh UTC+6." },
      { question: "How far ahead of Pakistan is Dhaka?", answer: "One hour. Pakistan is UTC+5 and Bangladesh UTC+6." },
    ],
  },
];

export function placeBySlug(slug: string): Place | undefined {
  return places.find((place) => place.slug === slug);
}

export function placeTitle(place: Place): string {
  // Search phrasing is "current time in <city>"; the visible heading keeps the shorter form.
  return place.title ?? `Current Local Time in ${place.regionLabel}`;
}

export function placeHeading(place: Place): string {
  return place.heading ?? `Time in ${place.regionLabel}`;
}

export function placeDescription(place: Place): string {
  const january = offsetLabel(place.zone, SAMPLE_DATES[0].ms);
  const july = offsetLabel(place.zone, SAMPLE_DATES[2].ms);
  // Kept under ~160 characters so Google shows it whole; the long explanation lives on the page.
  const tail = "See today's date, clock changes and the time gap to any city.";
  if (place.slug === "sydney") {
    return `Local time in Sydney, NSW (not Nova Scotia): Australia/Sydney is ${january} AEDT in January and ${july} AEST in July 2026. ${tail}`;
  }
  const offsets =
    january === july
      ? `is ${january} all year, with no daylight saving.`
      : `is ${january} in January and ${july} in July 2026.`;
  return `Local time in ${place.regionLabel}: ${place.zone} ${offsets} ${tail}`;
}

export function placePath(place: Place): string {
  return `/time/${place.slug}/`;
}
