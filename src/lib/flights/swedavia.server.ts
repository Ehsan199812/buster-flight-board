/**
 * Swedavia FlightInfo API v2 provider (server only — the key must never reach the browser).
 *
 * Not active yet: it is used automatically once a SWEDAVIA_FLIGHTINFO_KEY secret exists.
 * Endpoint and field names follow Swedavia's published FlightInfo v2 format; verify them
 * against the developer portal (https://apideveloper.swedavia.se) when connecting.
 */
import { DELAY_THRESHOLD_MIN } from "./status";
import type { Flight, FlightDirection, FlightProvider, FlightQuery, FlightStatus } from "./types";

const BASE_URL = "https://api.swedavia.se/flightinfo/v2";

interface SwedaviaTime {
  scheduledUtc?: string;
  estimatedUtc?: string;
  actualUtc?: string;
}

interface SwedaviaFlight {
  flightId: string;
  airlineOperator?: { iata?: string; icao?: string; name?: string };
  arrivalAirportIata?: string;
  arrivalAirportEnglish?: string;
  departureAirportIata?: string;
  departureAirportEnglish?: string;
  departureTime?: SwedaviaTime;
  arrivalTime?: SwedaviaTime;
  locationAndStatus?: {
    terminal?: string;
    gate?: string;
    gateAction?: string;
    gateActionEnglish?: string;
    flightLegStatus?: string;
    flightLegStatusEnglish?: string;
  };
  codeShareData?: string[];
}

interface SwedaviaResponse {
  flights?: SwedaviaFlight[];
}

function mapStatus(f: SwedaviaFlight, time: SwedaviaTime): FlightStatus {
  const loc = f.locationAndStatus ?? {};
  const text = `${loc.flightLegStatus ?? ""} ${loc.flightLegStatusEnglish ?? ""}`.toLowerCase();
  const gate = `${loc.gateAction ?? ""} ${loc.gateActionEnglish ?? ""}`.toLowerCase();
  if (text.includes("can")) return "cancelled";
  if (text.includes("dep")) return "departed";
  if (text.includes("lan")) return "landed";
  if (gate.includes("brd") || gate.includes("board")) return "boarding";
  if (text.includes("del")) return "delayed";
  if (time.scheduledUtc && time.estimatedUtc) {
    const late = (Date.parse(time.estimatedUtc) - Date.parse(time.scheduledUtc)) / 60000;
    if (late >= DELAY_THRESHOLD_MIN) return "delayed";
  }
  return "scheduled";
}

export function mapSwedaviaFlight(f: SwedaviaFlight, direction: FlightDirection): Flight {
  const time = (direction === "departures" ? f.departureTime : f.arrivalTime) ?? {};
  const code = f.airlineOperator?.iata ?? f.flightId.slice(0, 2);
  const number = f.flightId.slice(code.length).trim();
  return {
    id: `${direction}-${f.flightId}-${time.scheduledUtc ?? ""}`,
    flightNumber: `${code} ${number}`,
    airline: { code, name: f.airlineOperator?.name ?? code },
    direction,
    city:
      (direction === "departures" ? f.arrivalAirportEnglish : f.departureAirportEnglish) ?? "—",
    cityCode: (direction === "departures" ? f.arrivalAirportIata : f.departureAirportIata) ?? "",
    scheduledTime: time.scheduledUtc ?? new Date().toISOString(),
    estimatedTime: time.actualUtc ?? time.estimatedUtc ?? null,
    status: mapStatus(f, time),
    terminal: f.locationAndStatus?.terminal ?? null,
    gate: f.locationAndStatus?.gate ?? null,
    codeshares: f.codeShareData ?? [],
  };
}

export function createSwedaviaProvider(apiKey: string): FlightProvider {
  return {
    async getFlights(query: FlightQuery) {
      const url = `${BASE_URL}/${query.airport}/${query.direction}/${query.date}`;
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
          "Cache-Control": "no-cache",
          "Ocp-Apim-Subscription-Key": apiKey,
        },
      });
      if (!res.ok) throw new Error(`Swedavia FlightInfo responded with ${res.status}`);
      const body = (await res.json()) as SwedaviaResponse;
      return (body.flights ?? [])
        .map((f) => mapSwedaviaFlight(f, query.direction))
        .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
    },
  };
}
