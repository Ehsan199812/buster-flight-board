import { useMemo } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { Database, RefreshCw, SearchX } from "lucide-react";

import { AppHeader } from "@/components/flights/AppHeader";
import { AvionioWidget } from "@/components/flights/AvionioWidget";
import { BoardToolbar } from "@/components/flights/BoardToolbar";
import { FlightList } from "@/components/flights/FlightList";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DEFAULT_AIRPORT, getAirport } from "@/lib/flights/airports";
import { airlinesOf, countByStatus, earlierCutoff, filterFlights, isEarlierFlight } from "@/lib/flights/filter";
import { flightBoardQueryOptions } from "@/lib/flights/queries";
import { cleanBoardSearch, parseBoardSearch, type BoardSearchPatch } from "@/lib/flights/search";
import { STATUSES_BY_DIRECTION } from "@/lib/flights/status";
import { formatLongDate, formatTime } from "@/lib/flights/time";
import type { FlightDirection } from "@/lib/flights/types";

export const Route = createFileRoute("/")({
  validateSearch: parseBoardSearch,
  loaderDeps: ({ search }) => ({ airport: search.airport ?? DEFAULT_AIRPORT }),
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(flightBoardQueryOptions(deps.airport, "departures")),
      context.queryClient.ensureQueryData(flightBoardQueryOptions(deps.airport, "arrivals")),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Buster – Flight Information | Departures & Arrivals" },
      {
        name: "description",
        content: "Departures and arrivals for Stockholm Arlanda and other Swedish airports, with search and status filters.",
      },
      { property: "og:title", content: "Buster – Flight Information" },
      {
        property: "og:description",
        content: "Departures and arrivals for Stockholm Arlanda and other Swedish airports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FlightBoardPage,
  errorComponent: BoardError,
  notFoundComponent: () => <div className="p-10 text-center">No flight board found.</div>,
});

const TABS: { value: FlightDirection; label: string }[] = [
  { value: "departures", label: "Departures" },
  { value: "arrivals", label: "Arrivals" },
];

function FlightBoardPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const queryClient = useQueryClient();

  const airportCode = search.airport ?? DEFAULT_AIRPORT;
  const airport = getAirport(airportCode);
  const tab = search.tab ?? "departures";

  const departures = useSuspenseQuery(flightBoardQueryOptions(airportCode, "departures"));
  const arrivals = useSuspenseQuery(flightBoardQueryOptions(airportCode, "arrivals"));
  const active = tab === "departures" ? departures : arrivals;
  const board = active.data;

  const update = (patch: BoardSearchPatch) =>
    navigate({ search: (prev) => cleanBoardSearch({ ...prev, ...patch }), replace: true });

  // Searching or picking a status looks through the whole day; otherwise long-finished flights are tucked away.
  const showEarlier = Boolean(search.earlier || search.q || search.status);
  const cutoff = earlierCutoff(board.updatedAt);
  const filters = {
    query: search.q ?? "",
    status: search.status ?? null,
    airline: search.airline ?? null,
    hideCompletedBefore: showEarlier ? null : cutoff,
  };
  const visible = useMemo(
    () => filterFlights(board.flights, filters),
    [board.flights, filters.query, filters.status, filters.airline, filters.hideCompletedBefore],
  );
  const earlierCount = useMemo(
    () => board.flights.filter((f) => isEarlierFlight(f, cutoff)).length,
    [board.flights, cutoff],
  );
  const counts = useMemo(() => countByStatus(board.flights), [board.flights]);
  const airlines = useMemo(() => airlinesOf(board.flights), [board.flights]);
  const hasFilters = Boolean(filters.query || filters.status || filters.airline);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["flight-board", airportCode] });
  const refreshing = departures.isFetching || arrivals.isFetching;

  return (
    <div className="min-h-screen">
      <AppHeader
        airport={airportCode}
        onAirportChange={(code) => update({ airport: code, airline: undefined, q: undefined })}
      />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {formatLongDate(board.date)}
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-4xl">{airport.name}</h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1">
              <Database className="size-3" />
              {board.source === "sample" ? "Sample data" : "Swedavia live"}
            </span>
            <span className="board-digits">Updated {formatTime(board.updatedAt)}</span>
            <Button variant="outline" size="sm" onClick={refresh} disabled={refreshing} aria-label="Refresh flights">
              <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </div>

        {board.notice && (
          <p className="mt-4 rounded-lg border border-status-delayed/30 bg-status-delayed-soft px-4 py-2.5 text-sm text-status-delayed">
            {board.notice}
          </p>
        )}

        <div role="tablist" aria-label="Flight board" className="mt-6 grid grid-cols-2 gap-1 rounded-xl border bg-card p-1 shadow-board sm:inline-grid sm:w-auto">
          {TABS.map((t) => {
            const selected = t.value === tab;
            const count = (t.value === "departures" ? departures : arrivals).data.flights.length;
            return (
              <button
                key={t.value}
                role="tab"
                aria-selected={selected}
                onClick={() => update({ tab: t.value, status: undefined, earlier: undefined })}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-display text-base font-semibold transition-colors sm:min-w-44",
                  selected ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {t.label}
                <span className="board-digits rounded-md bg-background/60 px-1.5 text-xs">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5">
          <BoardToolbar
            query={filters.query}
            onQueryChange={(q) => update({ q })}
            airline={filters.airline}
            airlines={airlines}
            onAirlineChange={(airline) => update({ airline: airline ?? undefined })}
            status={filters.status}
            statuses={STATUSES_BY_DIRECTION[tab]}
            counts={counts}
            total={board.flights.length}
            onStatusChange={(status) => update({ status: status ?? undefined })}
            placeholder={`Search flight, airline or ${tab === "departures" ? "destination" : "origin"}`}
          />
        </div>

        <div className="mt-5">
          {!search.q && !search.status && earlierCount > 0 && (
            <button
              type="button"
              onClick={() => update({ earlier: !search.earlier || undefined })}
              className="mb-3 w-full rounded-lg border border-dashed bg-card px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {search.earlier ? "Hide" : "Show"} {earlierCount} earlier {tab === "departures" ? "departures" : "arrivals"}
            </button>
          )}
          {visible.length > 0 ? (
            <FlightList flights={visible} direction={tab} />
          ) : (
            <div className="rounded-xl border border-dashed bg-card px-6 py-14 text-center">
              <SearchX className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 font-display text-lg font-semibold">No flights match</p>
              <p className="mt-1 text-sm text-muted-foreground">Try another search or clear the filters.</p>
              {hasFilters && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => update({ q: undefined, status: undefined, airline: undefined })}
                >
                  Clear filters
                </Button>
              )}
            </div>
          )}
          {visible.length > 0 && (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Showing {visible.length} of {board.flights.length} {tab} · times are local
            </p>
          )}
        </div>

        {tab === "departures" && <AvionioWidget airport={airportCode} />}
      </main>
    </div>
  );
}

function BoardError({ error }: { error: unknown }) {
  const router = useRouter();
  return (
    <div role="alert" className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-xl font-bold">Flight information couldn't load</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : "Something went wrong."}
      </p>
      <Button className="mt-6" onClick={() => router.invalidate()}>
        Try again
      </Button>
    </div>
  );
}
