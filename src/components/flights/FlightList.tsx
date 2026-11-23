import { PlaneLanding, PlaneTakeoff } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/flights/time";
import type { Flight, FlightDirection } from "@/lib/flights/types";
import { StatusBadge } from "./StatusBadge";

function FlightTime({ flight, large }: { flight: Flight; large?: boolean }) {
  const scheduled = formatTime(flight.scheduledTime);
  const estimated = flight.estimatedTime ? formatTime(flight.estimatedTime) : null;
  const changed = estimated && estimated !== scheduled && flight.status !== "cancelled";
  return (
    <div className="board-digits leading-tight">
      <div
        className={cn(
          "font-semibold",
          large ? "text-xl" : "text-base",
          changed && "text-muted-foreground line-through decoration-1",
          flight.status === "cancelled" && "text-muted-foreground line-through decoration-1",
        )}
      >
        {scheduled}
      </div>
      {changed && <div className="text-sm font-semibold text-status-delayed">{estimated}</div>}
    </div>
  );
}

const isDone = (f: Flight) => f.status === "departed" || f.status === "landed";

export function FlightList({ flights, direction }: { flights: Flight[]; direction: FlightDirection }) {
  const cityLabel = direction === "departures" ? "Destination" : "Origin";
  const Icon = direction === "departures" ? PlaneTakeoff : PlaneLanding;

  return (
    <>
      {/* Desktop / tablet */}
      <div className="hidden overflow-hidden rounded-xl border bg-card shadow-board md:block">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b bg-muted text-[0.7rem] uppercase tracking-widest text-muted-foreground">
              <th className="px-5 py-3 font-semibold">Time</th>
              <th className="px-5 py-3 font-semibold">{cityLabel}</th>
              <th className="px-5 py-3 font-semibold">Flight</th>
              <th className="px-5 py-3 font-semibold">Airline</th>
              <th className="px-5 py-3 font-semibold">{direction === "departures" ? "Gate" : "Terminal"}</th>
              <th className="px-5 py-3 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {flights.map((f) => (
              <tr
                key={f.id}
                className={cn("border-b last:border-0 transition-colors hover:bg-muted/60", isDone(f) && "opacity-60")}
              >
                <td className="w-24 px-5 py-3.5 align-middle">
                  <FlightTime flight={f} />
                </td>
                <td className="px-5 py-3.5">
                  <div className="font-display text-base font-semibold">{f.city}</div>
                  <div className="board-digits text-xs text-muted-foreground">{f.cityCode}</div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="board-digits font-semibold">{f.flightNumber}</div>
                  {f.codeshares.length > 0 && (
                    <div className="board-digits text-xs text-muted-foreground">{f.codeshares.join(", ")}</div>
                  )}
                </td>
                <td className="px-5 py-3.5 text-sm">{f.airline.name}</td>
                <td className="px-5 py-3.5">
                  <span className="board-digits text-sm font-semibold">
                    {direction === "departures" ? (f.gate ?? "—") : f.terminal ? `T${f.terminal}` : "—"}
                  </span>
                  {direction === "departures" && f.terminal && (
                    <span className="ml-2 text-xs text-muted-foreground">T{f.terminal}</span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <StatusBadge status={f.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <ul className="space-y-2 md:hidden">
        {flights.map((f) => (
          <li
            key={f.id}
            className={cn("rounded-xl border bg-card p-4 shadow-board", isDone(f) && "opacity-60")}
          >
            <div className="flex items-start gap-4">
              <FlightTime flight={f} large />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate font-display text-base font-semibold">{f.city}</span>
                </div>
                <div className="mt-0.5 truncate text-sm text-muted-foreground">
                  <span className="board-digits font-semibold text-foreground">{f.flightNumber}</span> · {f.airline.name}
                </div>
              </div>
              <StatusBadge status={f.status} />
            </div>
            <div className="mt-3 flex gap-4 border-t pt-2.5 text-xs text-muted-foreground">
              {direction === "departures" && (
                <span>
                  Gate <span className="board-digits font-semibold text-foreground">{f.gate ?? "—"}</span>
                </span>
              )}
              <span>
                Terminal <span className="board-digits font-semibold text-foreground">{f.terminal ?? "—"}</span>
              </span>
              <span className="board-digits ml-auto">{f.cityCode}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
