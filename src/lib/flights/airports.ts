/** Swedavia airports (IATA codes are what FlightInfo API v2 expects in the URL). */
export const AIRPORTS = [
  { code: "ARN", name: "Stockholm Arlanda Airport", city: "Stockholm" },
  { code: "GOT", name: "Göteborg Landvetter Airport", city: "Gothenburg" },
  { code: "MMX", name: "Malmö Airport", city: "Malmö" },
  { code: "BMA", name: "Bromma Stockholm Airport", city: "Stockholm" },
  { code: "LLA", name: "Luleå Airport", city: "Luleå" },
  { code: "UME", name: "Umeå Airport", city: "Umeå" },
  { code: "VBY", name: "Visby Airport", city: "Visby" },
  { code: "KRN", name: "Kiruna Airport", city: "Kiruna" },
  { code: "OSD", name: "Åre Östersund Airport", city: "Östersund" },
  { code: "RNB", name: "Ronneby Airport", city: "Ronneby" },
] as const;

export type Airport = (typeof AIRPORTS)[number];
export type AirportCode = Airport["code"];

export const AIRPORT_CODES = AIRPORTS.map((a) => a.code) as [AirportCode, ...AirportCode[]];

export const DEFAULT_AIRPORT: AirportCode = "ARN";

export function isAirportCode(value: unknown): value is AirportCode {
  return typeof value === "string" && (AIRPORT_CODES as readonly string[]).includes(value);
}

export function getAirport(code: AirportCode): Airport {
  return AIRPORTS.find((a) => a.code === code) ?? AIRPORTS[0];
}
