/**
 * App-level flight model. Every data source (sample data today, Swedavia
 * FlightInfo API v2 later) is mapped into these shapes, so the UI never
 * depends on a provider's raw response format.
 */
import type { AirportCode } from "./airports";

export type FlightDirection = "departures" | "arrivals";

export type FlightStatus =
  | "scheduled"
  | "boarding"
  | "delayed"
  | "departed"
  | "landed"
  | "cancelled";

export interface Airline {
  code: string;
  name: string;
}

export interface Flight {
  id: string;
  flightNumber: string;
  airline: Airline;
  direction: FlightDirection;
  /** Destination for departures, origin for arrivals. */
  city: string;
  cityCode: string;
  /** ISO 8601 UTC timestamps. */
  scheduledTime: string;
  estimatedTime: string | null;
  status: FlightStatus;
  terminal: string | null;
  gate: string | null;
  codeshares: string[];
}

export type FlightSource = "sample" | "swedavia";

export interface FlightBoard {
  airport: AirportCode;
  direction: FlightDirection;
  /** Local airport date, YYYY-MM-DD. */
  date: string;
  flights: Flight[];
  source: FlightSource;
  updatedAt: string;
  /** Shown to the user when the live source failed and sample data is used instead. */
  notice: string | null;
}

export interface FlightQuery {
  airport: AirportCode;
  direction: FlightDirection;
  date: string;
}

/** Anything that can supply flights for an airport, direction and date. */
export interface FlightProvider {
  getFlights(query: FlightQuery, now: Date): Promise<Flight[]>;
}
