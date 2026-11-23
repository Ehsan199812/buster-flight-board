import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/flights/status";
import type { FlightStatus } from "@/lib/flights/types";

const badge = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider",
  {
    variants: {
      status: {
        scheduled: "bg-status-scheduled-soft text-status-scheduled",
        boarding: "bg-status-boarding-soft text-status-boarding",
        delayed: "bg-status-delayed-soft text-status-delayed",
        departed: "bg-status-departed-soft text-status-departed",
        landed: "bg-status-landed-soft text-status-landed",
        cancelled: "bg-status-cancelled-soft text-status-cancelled",
      },
    },
  },
);

export function StatusBadge({ status, className }: { status: FlightStatus; className?: string }) {
  return (
    <span className={cn(badge({ status }), className)}>
      <span
        aria-hidden
        className={cn("size-1.5 rounded-full bg-current", status === "boarding" && "animate-pulse-dot")}
      />
      {STATUS_LABELS[status]}
    </span>
  );
}
