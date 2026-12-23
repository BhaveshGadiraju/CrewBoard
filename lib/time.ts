const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];
const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "in 3 days", "2 hours ago" or "just now". */
export function relativeTime(iso: string, now = Date.now()) {
  const seconds = (Date.parse(iso) - now) / 1000;
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return format.format(Math.trunc(seconds / size), unit);
  }
  return seconds > 0 ? "in under a minute" : "just now";
}

export function isPast(iso: string, now = Date.now()) {
  return Date.parse(iso) <= now;
}

/** Deadlines within three days deserve attention. */
export function isSoon(iso: string, now = Date.now()) {
  const left = Date.parse(iso) - now;
  return left > 0 && left < 3 * 86_400_000;
}
