import { ExternalLink, Radio } from "lucide-react";

import { getAirport, type AirportCode } from "@/lib/flights/airports";
import type { FlightDirection } from "@/lib/flights/types";

/**
 * Avionio's free live-departures widget, embedded as an iframe. It follows the
 * airport picked in the header. Its data is independent of the Buster board,
 * so our search and filters do not apply inside it.
 */
export function AvionioWidget({ airport, direction }: { airport: AirportCode; direction: FlightDirection }) {
  const info = getAirport(airport);
  const code = airport.toLowerCase();
  const src = `https://www.avionio.com/widget/en/${code}/${direction}?style=3`;
  const pageUrl = `https://www.avionio.com/en/airport/${code}/${direction}`;

  return (
    <section aria-labelledby="avionio-heading" className="mt-10">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Radio className="size-3.5 text-status-boarding" />
            Live
          </p>
          <h2 id="avionio-heading" className="mt-1 font-display text-xl font-bold sm:text-2xl">
            {direction === "departures" ? `Live departures from ${info.city}` : `Live arrivals to ${info.city}`}
          </h2>
        </div>
        <a
          href={pageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Open on Avionio <ExternalLink className="size-3" />
        </a>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-board">
        <iframe
          key={src}
          src={src}
          title={`${airport} • ${info.name} – Live ${direction === "departures" ? "Departures" : "Arrivals"}`}
          loading="lazy"
          className="block h-[560px] w-full border-0 sm:h-[650px]"
        />
      </div>

      <p className="mt-2 text-center text-xs text-muted-foreground">
        <a
          href={pageUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`${airport} • ${info.name} - Live ${direction === "departures" ? "Departures" : "Arrivals"}`}
          className="hover:text-foreground"
        >
          {airport} • {info.name} - Live {direction === "departures" ? "Departures" : "Arrivals"}
        </a>{" "}
        <span className="text-destructive">♥</span>{" "}
        <a
          href="https://www.avionio.com/en"
          target="_blank"
          rel="noopener noreferrer"
          title="Airport arrivals and departures worldwide"
          className="hover:text-foreground"
        >
          Avionio.com
        </a>
      </p>
    </section>
  );
}
