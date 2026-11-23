import type { FlightDirection, FlightStatus } from "./types";

export const STATUS_LABELS: Record<FlightStatus, string> = {
  scheduled: "Scheduled",
  boarding: "Boarding",
  delayed: "Delayed",
  departed: "Departed",
  landed: "Landed",
  cancelled: "Cancelled",
};

/** Statuses that can appear on each board, in display order. */
export const STATUSES_BY_DIRECTION: Record<FlightDirection, FlightStatus[]> = {
  departures: ["scheduled", "boarding", "delayed", "departed", "cancelled"],
  arrivals: ["scheduled", "delayed", "landed", "cancelled"],
};

/** Boarding opens this many minutes before the (expected) departure. */
export const BOARDING_WINDOW_MIN = 30;
/** A flight counts as delayed when it is this many minutes late or more. */
export const DELAY_THRESHOLD_MIN = 15;

export function isFlightStatus(value: unknown): value is FlightStatus {
  return typeof value === "string" && value in STATUS_LABELS;
}

export function deriveStatus(input: {
  direction: FlightDirection;
  scheduledMin: number;
  delayMin: number;
  cancelled: boolean;
  nowMin: number;
}): FlightStatus {
  const { direction, scheduledMin, delayMin, cancelled, nowMin } = input;
  if (cancelled) return "cancelled";
  const expected = scheduledMin + delayMin;
  if (direction === "departures") {
    if (nowMin >= expected) return "departed";
    if (nowMin >= expected - BOARDING_WINDOW_MIN) return "boarding";
  } else if (nowMin >= expected) {
    return "landed";
  }
  return delayMin >= DELAY_THRESHOLD_MIN ? "delayed" : "scheduled";
}
