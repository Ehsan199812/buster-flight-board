/** All airport times are shown in Swedish local time, on server and browser alike. */
export const AIRPORT_TIME_ZONE = "Europe/Stockholm";

function zonedParts(at: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: AIRPORT_TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

/** Local airport date as YYYY-MM-DD. */
export function localDate(at: Date): string {
  const p = zonedParts(at);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

/** Minutes since local midnight at the airport. */
export function localMinutes(at: Date): number {
  const p = zonedParts(at);
  return p.hour * 60 + p.minute;
}

/** Converts a local airport date + minutes-since-midnight into a UTC Date. */
export function localToUtc(date: string, minutes: number): Date {
  const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, 0, minutes);
  const p = zonedParts(new Date(guess));
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  const offset = asUtc - guess;
  return new Date(guess - offset);
}

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: AIRPORT_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso));
}

export function formatLongDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T12:00:00Z`));
}
