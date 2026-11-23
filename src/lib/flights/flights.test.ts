import { describe, expect, it } from "vitest";

import { earlierCutoff, filterFlights, isEarlierFlight } from "./filter";
import { buildSampleFlights } from "./sample-provider";
import { deriveStatus } from "./status";
import { localToUtc } from "./time";
import type { Flight } from "./types";

const base = { scheduledMin: 600, delayMin: 0, cancelled: false };

describe("flight status", () => {
  it("shows a departure as Boarding within 30 minutes of departure", () => {
    expect(deriveStatus({ ...base, direction: "departures", nowMin: 580 })).toBe("boarding");
  });
  it("shows a departure as Scheduled more than 30 minutes before departure", () => {
    expect(deriveStatus({ ...base, direction: "departures", nowMin: 560 })).toBe("scheduled");
  });
  it("shows a departure 15+ minutes late as Delayed until boarding opens", () => {
    expect(deriveStatus({ ...base, direction: "departures", delayMin: 45, nowMin: 590 })).toBe("delayed");
  });
  it("shows a departure as Departed once its expected time has passed", () => {
    expect(deriveStatus({ ...base, direction: "departures", delayMin: 20, nowMin: 621 })).toBe("departed");
  });
  it("shows an arrival as Landed once its expected time has passed", () => {
    expect(deriveStatus({ ...base, direction: "arrivals", nowMin: 601 })).toBe("landed");
  });
  it("keeps a cancelled flight Cancelled regardless of time", () => {
    expect(deriveStatus({ ...base, direction: "departures", cancelled: true, nowMin: 700 })).toBe("cancelled");
  });
});

describe("flight search and filters", () => {
  const flights = buildSampleFlights(
    { airport: "ARN", direction: "departures", date: "2026-11-23" },
    localToUtc("2026-11-23", 12 * 60),
  );

  it("finds a flight number typed without the space", () => {
    const result = filterFlights(flights, { query: "sk1415", status: null, airline: null });
    expect(result.map((f) => f.flightNumber)).toContain("SK 1415");
  });
  it("matches destination city case-insensitively", () => {
    const result = filterFlights(flights, { query: "LONDON", status: null, airline: null });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((f) => f.city.startsWith("London"))).toBe(true);
  });
  it("keeps only the chosen status and airline", () => {
    const result = filterFlights(flights, { query: "", status: "departed", airline: "SK" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((f: Flight) => f.status === "departed" && f.airline.code === "SK")).toBe(true);
  });
});

describe("earlier flights", () => {
  const now = localToUtc("2026-11-23", 12 * 60);
  const flights = buildSampleFlights({ airport: "ARN", direction: "departures", date: "2026-11-23" }, now);

  it("hides flights that departed more than 60 minutes ago by default", () => {
    const cutoff = earlierCutoff(now.toISOString());
    expect(cutoff).toBe("2026-11-23T10:00:00.000Z");
    const result = filterFlights(flights, { query: "", status: null, airline: null, hideCompletedBefore: cutoff });
    expect(result.some((f) => f.flightNumber === "LH 803" && f.scheduledTime === "2026-11-23T05:00:00.000Z")).toBe(false);
    expect(result.every((f) => !isEarlierFlight(f, cutoff))).toBe(true);
    expect(result.length).toBeLessThan(flights.length);
  });
});

describe("airport local time", () => {
  it("converts Stockholm 06:10 in winter to 05:10 UTC", () => {
    expect(localToUtc("2026-11-23", 6 * 60 + 10).toISOString()).toBe("2026-11-23T05:10:00.000Z");
  });
});
