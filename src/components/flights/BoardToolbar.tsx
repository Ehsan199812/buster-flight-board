import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/lib/flights/status";
import type { FlightStatus } from "@/lib/flights/types";

const ALL = "all";

export function BoardToolbar({
  query,
  onQueryChange,
  airline,
  airlines,
  onAirlineChange,
  status,
  statuses,
  counts,
  total,
  onStatusChange,
  placeholder,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  airline: string | null;
  airlines: { code: string; name: string }[];
  onAirlineChange: (code: string | null) => void;
  status: FlightStatus | null;
  statuses: FlightStatus[];
  counts: Partial<Record<FlightStatus, number>>;
  total: number;
  onStatusChange: (status: FlightStatus | null) => void;
  placeholder: string;
}) {
  const chip = (active: boolean) =>
    cn(
      "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
      active
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-card text-foreground hover:border-primary/40",
    );

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={placeholder}
            aria-label="Search flights"
            className="h-11 bg-card pl-9 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <Select value={airline ?? ALL} onValueChange={(v) => onAirlineChange(v === ALL ? null : v)}>
          <SelectTrigger aria-label="Filter by airline" className="h-11 bg-card sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All airlines</SelectItem>
            {airlines.map((a) => (
              <SelectItem key={a.code} value={a.code}>
                {a.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by status">
        <button type="button" className={chip(status === null)} onClick={() => onStatusChange(null)} aria-pressed={status === null}>
          All <span className="board-digits text-xs opacity-70">{total}</span>
        </button>
        {statuses.map((s) => (
          <button
            key={s}
            type="button"
            className={chip(status === s)}
            onClick={() => onStatusChange(status === s ? null : s)}
            aria-pressed={status === s}
          >
            {STATUS_LABELS[s]} <span className="board-digits text-xs opacity-70">{counts[s] ?? 0}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
