import type { Flight, FlightStatus } from "./types";

export interface FlightFilters {
  query: string;
  status: FlightStatus | null;
  airline: string | null;
  /** When set, departed/landed flights finished before this ISO time are hidden. */
  hideCompletedBefore?: string | null;
}

/** Finished flights stay on the board this long before being tucked under "earlier". */
export const EARLIER_CUTOFF_MIN = 60;

export function earlierCutoff(referenceIso: string): string {
  return new Date(Date.parse(referenceIso) - EARLIER_CUTOFF_MIN * 60_000).toISOString();
}

export function isEarlierFlight(f: Flight, cutoffIso: string): boolean {
  if (f.status !== "departed" && f.status !== "landed") return false;
  return (f.estimatedTime ?? f.scheduledTime) < cutoffIso;
}

const normalize = (value: string) => value.toLowerCase().replace(/\s+/g, "");

/** Search matches flight number (spaces ignored), airline, city, airport code and codeshares. */
export function filterFlights(flights: Flight[], filters: FlightFilters): Flight[] {
  const q = normalize(filters.query);
  return flights.filter((f) => {
    if (filters.status && f.status !== filters.status) return false;
    if (filters.airline && f.airline.code !== filters.airline) return false;
    if (filters.hideCompletedBefore && isEarlierFlight(f, filters.hideCompletedBefore)) return false;
    if (!q) return true;
    const haystack = [f.flightNumber, f.airline.name, f.airline.code, f.city, f.cityCode, ...f.codeshares];
    return haystack.some((value) => normalize(value).includes(q));
  });
}

export function countByStatus(flights: Flight[]): Partial<Record<FlightStatus, number>> {
  const counts: Partial<Record<FlightStatus, number>> = {};
  for (const f of flights) counts[f.status] = (counts[f.status] ?? 0) + 1;
  return counts;
}

export function airlinesOf(flights: Flight[]) {
  const map = new Map<string, string>();
  for (const f of flights) map.set(f.airline.code, f.airline.name);
  return [...map.entries()]
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
