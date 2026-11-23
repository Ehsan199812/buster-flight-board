/**
 * Realistic sample timetable for Swedavia airports. Results are deterministic
 * per airport + date, and statuses follow the current local time, so the board
 * behaves like a live one. Replace with the Swedavia provider once a key exists.
 */
import type { AirportCode } from "./airports";
import { deriveStatus } from "./status";
import { localMinutes, localToUtc } from "./time";
import type { Airline, Flight, FlightProvider, FlightQuery } from "./types";

const AIRLINES: Record<string, string> = {
  SK: "SAS",
  DY: "Norwegian",
  TF: "BRA",
  LH: "Lufthansa",
  KL: "KLM",
  AF: "Air France",
  BA: "British Airways",
  AY: "Finnair",
  LX: "SWISS",
  OS: "Austrian",
  SN: "Brussels Airlines",
  LO: "LOT Polish Airlines",
  BT: "airBaltic",
  TK: "Turkish Airlines",
  QR: "Qatar Airways",
  EK: "Emirates",
  ET: "Ethiopian Airlines",
  DL: "Delta",
  FI: "Icelandair",
  W6: "Wizz Air",
  A3: "Aegean Airlines",
};

interface Route {
  airline: string;
  number: number;
  city: string;
  cityCode: string;
  times: string[];
}

const r = (airline: string, number: number, city: string, cityCode: string, times: string[]): Route => ({
  airline,
  number,
  city,
  cityCode,
  times,
});

const ROUTES: Record<AirportCode, Route[]> = {
  ARN: [
    r("SK", 1415, "Copenhagen", "CPH", ["06:10", "09:25", "12:40", "16:05", "19:30"]),
    r("SK", 1453, "Oslo", "OSL", ["06:45", "11:15", "17:20", "21:05"]),
    r("AY", 802, "Helsinki", "HEL", ["07:05", "10:50", "15:35", "20:15"]),
    r("SK", 151, "Gothenburg", "GOT", ["06:30", "08:35", "14:10", "18:45"]),
    r("SK", 107, "Malmö", "MMX", ["07:00", "12:05", "17:50"]),
    r("SK", 4, "Luleå", "LLA", ["06:20", "13:30", "19:55"]),
    r("SK", 40, "Umeå", "UME", ["07:40", "15:10", "20:35"]),
    r("SK", 50, "Kiruna", "KRN", ["09:15", "17:45"]),
    r("SK", 60, "Åre Östersund", "OSD", ["08:05", "18:10"]),
    r("SK", 303, "Visby", "VBY", ["10:10", "16:20"]),
    r("BA", 777, "London Heathrow", "LHR", ["07:35", "13:20", "18:30"]),
    r("DY", 4301, "London Gatwick", "LGW", ["08:20", "18:55"]),
    r("LH", 803, "Frankfurt", "FRA", ["06:00", "10:05", "14:40", "18:15"]),
    r("LH", 2417, "Munich", "MUC", ["06:35", "12:20", "17:05"]),
    r("KL", 1110, "Amsterdam", "AMS", ["06:15", "10:45", "15:00", "19:10"]),
    r("AF", 1063, "Paris Charles de Gaulle", "CDG", ["07:10", "12:55", "17:40"]),
    r("LX", 1249, "Zurich", "ZRH", ["07:25", "16:40"]),
    r("OS", 314, "Vienna", "VIE", ["08:50", "18:35"]),
    r("SN", 2296, "Brussels", "BRU", ["09:40", "17:15"]),
    r("LO", 454, "Warsaw", "WAW", ["08:00", "16:25"]),
    r("BT", 106, "Riga", "RIX", ["07:50", "13:05", "19:45"]),
    r("TK", 1796, "Istanbul", "IST", ["11:30", "19:05"]),
    r("QR", 170, "Doha", "DOH", ["16:50"]),
    r("EK", 158, "Dubai", "DXB", ["15:35"]),
    r("ET", 715, "Addis Ababa", "ADD", ["22:10"]),
    r("SK", 903, "New York Newark", "EWR", ["16:10"]),
    r("DL", 207, "New York JFK", "JFK", ["10:20"]),
    r("FI", 307, "Reykjavík", "KEF", ["13:45"]),
    r("DY", 4447, "Barcelona", "BCN", ["09:55"]),
    r("SK", 2591, "Málaga", "AGP", ["08:15"]),
    r("DY", 4305, "Alicante", "ALC", ["07:15"]),
    r("SK", 2617, "Nice", "NCE", ["10:30"]),
    r("W6", 1756, "Budapest", "BUD", ["14:20"]),
    r("A3", 761, "Athens", "ATH", ["12:10"]),
  ],
  GOT: [
    r("SK", 156, "Stockholm Arlanda", "ARN", ["06:00", "07:30", "10:15", "13:40", "16:55", "19:20"]),
    r("KL", 1206, "Amsterdam", "AMS", ["06:10", "13:20", "18:05"]),
    r("LH", 813, "Frankfurt", "FRA", ["06:40", "17:10"]),
    r("SK", 1427, "Copenhagen", "CPH", ["07:15", "15:45"]),
    r("BA", 793, "London Heathrow", "LHR", ["11:50"]),
    r("AY", 862, "Helsinki", "HEL", ["08:35", "18:40"]),
    r("TK", 1784, "Istanbul", "IST", ["12:25"]),
    r("BT", 156, "Riga", "RIX", ["09:20"]),
    r("W6", 1716, "Gdańsk", "GDN", ["15:10"]),
    r("DY", 4371, "Barcelona", "BCN", ["10:40"]),
  ],
  MMX: [
    r("SK", 108, "Stockholm Arlanda", "ARN", ["06:05", "08:40", "12:30", "16:15", "19:45"]),
    r("DY", 4105, "Stockholm Arlanda", "ARN", ["07:20", "17:35"]),
    r("TF", 12, "Stockholm Bromma", "BMA", ["06:50", "11:40", "18:25"]),
    r("W6", 1802, "Skopje", "SKP", ["13:05"]),
    r("W6", 1764, "Gdańsk", "GDN", ["10:50"]),
  ],
  BMA: [
    r("TF", 21, "Gothenburg", "GOT", ["06:30", "09:10", "14:05", "18:20"]),
    r("TF", 11, "Malmö", "MMX", ["07:00", "12:45", "17:30"]),
    r("TF", 251, "Visby", "VBY", ["08:15", "16:50"]),
    r("TF", 701, "Umeå", "UME", ["07:45", "18:05"]),
    r("TF", 401, "Luleå", "LLA", ["09:30"]),
    r("TF", 601, "Ängelholm", "AGH", ["10:20"]),
  ],
  LLA: [
    r("SK", 5, "Stockholm Arlanda", "ARN", ["06:10", "09:30", "14:45", "19:10"]),
    r("DY", 4011, "Stockholm Arlanda", "ARN", ["07:30", "17:20"]),
    r("TF", 402, "Stockholm Bromma", "BMA", ["10:55"]),
  ],
  UME: [
    r("SK", 19, "Stockholm Arlanda", "ARN", ["06:00", "10:40", "16:30", "20:10"]),
    r("TF", 702, "Stockholm Bromma", "BMA", ["08:35", "18:50"]),
    r("DY", 4041, "Stockholm Arlanda", "ARN", ["12:15"]),
  ],
  VBY: [
    r("TF", 252, "Stockholm Bromma", "BMA", ["09:40", "18:15"]),
    r("SK", 304, "Stockholm Arlanda", "ARN", ["07:10", "15:50"]),
  ],
  KRN: [
    r("SK", 21, "Stockholm Arlanda", "ARN", ["06:30", "12:45", "19:05"]),
    r("DY", 4061, "Stockholm Arlanda", "ARN", ["10:15"]),
  ],
  OSD: [
    r("SK", 16, "Stockholm Arlanda", "ARN", ["07:00", "13:20", "18:40"]),
    r("DY", 4033, "Stockholm Arlanda", "ARN", ["09:50"]),
  ],
  RNB: [
    r("SK", 136, "Stockholm Arlanda", "ARN", ["06:15", "11:30", "17:55"]),
    r("TF", 32, "Stockholm Bromma", "BMA", ["08:00", "16:40"]),
  ],
};

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Small seeded PRNG so a given flight keeps the same delay/gate all day. */
function seeded(seed: string) {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const toMinutes = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const DAY_START = 6 * 60;
const DAY_SPAN = 17 * 60 + 30;

function terminalAndGate(airport: AirportCode, airline: string, rand: () => number) {
  if (airport === "ARN") {
    if (["AY", "BT", "W6", "FI"].includes(airline)) {
      return { terminal: "2", gate: String(61 + Math.floor(rand() * 9)) };
    }
    const pier = rand() > 0.45 ? "F" : "G";
    return { terminal: "5", gate: `${pier}${2 + Math.floor(rand() * 36)}` };
  }
  const gates = airport === "GOT" || airport === "MMX" ? 22 : 6;
  return { terminal: null, gate: String(1 + Math.floor(rand() * gates)) };
}

export function buildSampleFlights(query: FlightQuery, now: Date): Flight[] {
  const { airport, direction, date } = query;
  const nowMin = localMinutes(now);
  const flights: Flight[] = [];

  ROUTES[airport].forEach((route, routeIndex) => {
    route.times.forEach((time, slot) => {
      const number = route.number + slot * 2 + (direction === "arrivals" ? 1 : 0);
      const flightNumber = `${route.airline} ${String(number).padStart(3, "0")}`;
      const rand = seeded(`${airport}|${direction}|${date}|${flightNumber}`);

      const depMin = toMinutes(time);
      const scheduledMin =
        direction === "departures"
          ? depMin
          : DAY_START + ((depMin - DAY_START + 185 + routeIndex * 23) % DAY_SPAN);
      const roundedMin = Math.round(scheduledMin / 5) * 5;

      const roll = rand();
      const cancelled = roll < 0.03;
      const delayMin = !cancelled && roll < 0.2 ? 15 + Math.round((rand() * 75) / 5) * 5 : 0;
      const status = deriveStatus({ direction, scheduledMin: roundedMin, delayMin, cancelled, nowMin });
      const { terminal, gate } = terminalAndGate(airport, route.airline, rand);

      const airline: Airline = { code: route.airline, name: AIRLINES[route.airline] ?? route.airline };
      const codeshares =
        route.airline === "SK" && rand() > 0.6 ? [`LH ${5000 + Math.floor(rand() * 900)}`] : [];

      flights.push({
        id: `${airport}-${direction}-${date}-${routeIndex}-${slot}-${flightNumber.replace(" ", "")}`,
        flightNumber,
        airline,
        direction,
        city: route.city,
        cityCode: route.cityCode,
        scheduledTime: localToUtc(date, roundedMin).toISOString(),
        estimatedTime: delayMin > 0 ? localToUtc(date, roundedMin + delayMin).toISOString() : null,
        status,
        terminal,
        gate: direction === "departures" ? gate : null,
        codeshares,
      });
    });
  });

  return flights.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
}

export const sampleFlightProvider: FlightProvider = {
  getFlights: async (query, now) => buildSampleFlights(query, now),
};
