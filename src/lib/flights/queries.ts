import { queryOptions } from "@tanstack/react-query";

import type { AirportCode } from "./airports";
import { getFlightBoard } from "./flights.functions";
import type { FlightDirection } from "./types";

export const flightBoardQueryOptions = (airport: AirportCode, direction: FlightDirection) =>
  queryOptions({
    queryKey: ["flight-board", airport, direction],
    queryFn: () => getFlightBoard({ data: { airport, direction } }),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
