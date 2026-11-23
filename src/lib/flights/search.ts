import { isAirportCode, type AirportCode } from "./airports";
import { isFlightStatus } from "./status";
import type { FlightDirection, FlightStatus } from "./types";

/** Board state kept in the URL so views can be shared and survive a reload. */
export interface BoardSearch {
  airport?: AirportCode;
  tab?: FlightDirection;
  q?: string;
  status?: FlightStatus;
  airline?: string;
  earlier?: boolean;
}

export type BoardSearchPatch = { [K in keyof BoardSearch]?: BoardSearch[K] | undefined };

export function parseBoardSearch(search: Record<string, unknown>): BoardSearch {
  return cleanBoardSearch({
    airport: isAirportCode(search["airport"]) ? search["airport"] : undefined,
    tab: search["tab"] === "arrivals" || search["tab"] === "departures" ? search["tab"] : undefined,
    q: typeof search["q"] === "string" ? search["q"] : undefined,
    status: isFlightStatus(search["status"]) ? search["status"] : undefined,
    airline: typeof search["airline"] === "string" ? search["airline"] : undefined,
    earlier: search["earlier"] === true || search["earlier"] === "true" ? true : undefined,
  });
}

/** Drops empty values so URLs stay short. */
export function cleanBoardSearch(patch: BoardSearchPatch): BoardSearch {
  const out: BoardSearch = {};
  if (patch.airport) out.airport = patch.airport;
  if (patch.tab) out.tab = patch.tab;
  if (patch.q) out.q = patch.q;
  if (patch.status) out.status = patch.status;
  if (patch.airline) out.airline = patch.airline;
  if (patch.earlier) out.earlier = true;
  return out;
}
