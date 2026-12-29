// Everything seasonal, and the showroom opening date, in one place.
//
// TO TURN THE FESTIVE EFFECTS OFF EARLY: set `festive` to false.
// IF THE OPENING DATE MOVES: change `opening`. Every page follows it.
//
// Nothing here needs a manual clean-up. A small script in the page head
// (SeasonHead.astro) works out today's date in India and marks <html> with
// the current phase, so the greeting, the lights and the countdown change
// and then disappear by themselves, without a new deploy.
//
//   newyear    until newYearUntil      greeting, lights, fireworks
//   countdown  until the day before    lights, "opens 15 January"
//              Pongal
//   pongal     pongalFrom–pongalUntil  Pongal greeting, lights; fireworks
//                                      from the opening day itself
//   open       until noticeUntil       "now open" notice only
//   (none)     afterwards              the ordinary site
//
// All dates are the last (or first) whole day, India time.
export const season = {
  festive: true,
  newYearUntil: "2027-01-05",
  // Thai Pongal 2027 is Friday 15 January; Bhogi is the 14th.
  pongalFrom: "2027-01-14",
  pongalUntil: "2027-01-17",
  opening: "2027-01-15", // told to us by the owner, 2026-12-29
  noticeUntil: "2027-01-31",
} as const;

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);
const format = (locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(day(season.opening));

/** "15 January" / "15 January 2027", always from the one date above. */
export const openingShort = format("en-GB", { day: "numeric", month: "long" });
export const openingLong = format("en-GB", { day: "numeric", month: "long", year: "numeric" });
export const openingWeekday = format("en-GB", { weekday: "long" });
export const openingDay = format("en-GB", { day: "numeric" });
export const openingShortTa = "ஜனவரி 15";
export const openingLongTa = "ஜனவரி 15, 2027";

/** Without JavaScript a page shows whatever was true when it was built. */
const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
export const openAtBuild = today >= season.opening;
