// Everything seasonal, and the showroom opening date, in one place.
//
// TO TURN THE FESTIVE EFFECTS OFF EARLY: set `festive` to false.
//
// THE OPENING DATE IS NOT CONFIRMED (owner, 2026-12-29), so `opening` is null
// and the site says only that the new showroom is on the way. Nothing will
// announce an opening by itself while it is null. Once the owner confirms a
// date, write it here ("2027-02-10") and every page follows: the countdown
// appears, and on that morning the wording changes to "now open".
//
// Nothing festive needs a manual clean-up. A small script in the page head
// (SeasonHead.astro) works out today's date in India and marks <html> with
// the current phase, so each part appears and disappears by itself, without a
// new deploy.
//
//   newyear    until newYearUntil      greeting, lights, fireworks
//   pongal     pongalFrom–pongalUntil  Pongal greeting, lights; fireworks
//                                      too if the showroom has opened
//   countdown  only with a date        lights, "Showroom opens …"
//   open       only with a date        "now open" notice, noticeDays long
//   (none)     otherwise               the ordinary site
//
// All dates are whole days, India time.
export const season = {
  festive: true,
  newYearUntil: "2027-01-05",
  // Thai Pongal 2027 is Friday 15 January; Bhogi is the 14th.
  pongalFrom: "2027-01-14",
  pongalUntil: "2027-01-17",
  opening: null as string | null,
  noticeDays: 16,
};

const format = (options: Intl.DateTimeFormatOptions, locale = "en-GB") =>
  season.opening ? new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(new Date(`${season.opening}T00:00:00Z`)) : "";

/** False until the owner confirms a date. Check it before using the text below. */
export const hasDate = season.opening !== null;
/** "10 February" / "10 February 2027", always from the one date above. */
export const openingShort = format({ day: "numeric", month: "long" });
export const openingLong = format({ day: "numeric", month: "long", year: "numeric" });
export const openingWeekday = format({ weekday: "long" });
export const openingDay = format({ day: "numeric" });
export const openingShortTa = format({ day: "numeric", month: "long" }, "ta-IN");
export const openingLongTa = format({ day: "numeric", month: "long", year: "numeric" }, "ta-IN");

/** Without JavaScript a page shows whatever was true when it was built. */
const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
export const openAtBuild = season.opening !== null && today >= season.opening;
