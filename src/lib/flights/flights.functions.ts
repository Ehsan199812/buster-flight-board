import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { AIRPORT_CODES } from "./airports";
import { sampleFlightProvider } from "./sample-provider";
import { localDate } from "./time";
import type { FlightBoard, FlightProvider, FlightSource } from "./types";

const boardInput = z.object({
  airport: z.enum(AIRPORT_CODES),
  direction: z.enum(["departures", "arrivals"]),
});

/**
 * Single entry point for flight data. Uses Swedavia FlightInfo API v2 when the
 * SWEDAVIA_FLIGHTINFO_KEY secret is set, otherwise the built-in sample timetable.
 */
export const getFlightBoard = createServerFn({ method: "GET" })
  .inputValidator((input: z.input<typeof boardInput>) => boardInput.parse(input))
  .handler(async ({ data }): Promise<FlightBoard> => {
    const now = new Date();
    const query = { ...data, date: localDate(now) };
    const apiKey = process.env["SWEDAVIA_FLIGHTINFO_KEY"];

    let provider: FlightProvider = sampleFlightProvider;
    let source: FlightSource = "sample";
    if (apiKey) {
      const { createSwedaviaProvider } = await import("./swedavia.server");
      provider = createSwedaviaProvider(apiKey);
      source = "swedavia";
    }

    try {
      const flights = await provider.getFlights(query, now);
      return { ...query, flights, source, updatedAt: now.toISOString(), notice: null };
    } catch (error) {
      console.error("Flight provider failed, using sample data", error);
      const flights = await sampleFlightProvider.getFlights(query, now);
      return {
        ...query,
        flights,
        source: "sample",
        updatedAt: now.toISOString(),
        notice: "Live flight data is unavailable right now, so sample flights are shown.",
      };
    }
  });
