import { useEffect, useState } from "react";
import { Plane } from "lucide-react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AIRPORTS, type AirportCode } from "@/lib/flights/airports";
import { formatTime } from "@/lib/flights/time";

function LocalClock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setNow(formatTime(new Date().toISOString()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="hidden text-right sm:block">
      <div className="board-digits text-lg font-semibold leading-none text-header-foreground">
        {now ?? "--:--"}
      </div>
      <div className="mt-1 text-[0.65rem] uppercase tracking-widest text-header-muted">Local time</div>
    </div>
  );
}

export function AppHeader({
  airport,
  onAirportChange,
}: {
  airport: AirportCode;
  onAirportChange: (code: AirportCode) => void;
}) {
  return (
    <header className="border-b border-header-border bg-header text-header-foreground">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground">
            <Plane className="size-5 -rotate-45" strokeWidth={2.25} />
          </div>
          <div className="leading-tight">
            <div className="font-display text-xl font-bold tracking-tight">Buster</div>
            <div className="text-xs text-header-muted">Flight Information</div>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-5">
          <LocalClock />
          <Select value={airport} onValueChange={(v) => onAirportChange(v as AirportCode)}>
            <SelectTrigger
              aria-label="Select airport"
              className="h-10 w-[10.5rem] border-header-border bg-header-surface text-header-foreground sm:w-60"
            >
              <SelectValue>
                <span className="board-digits mr-2 font-semibold">{airport}</span>
                <span className="sm:hidden">{AIRPORTS.find((a) => a.code === airport)?.city}</span>
                <span className="hidden truncate sm:inline">
                  {AIRPORTS.find((a) => a.code === airport)?.name}
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {AIRPORTS.map((a) => (
                <SelectItem key={a.code} value={a.code}>
                  <span className="board-digits mr-2 font-semibold">{a.code}</span>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  );
}
