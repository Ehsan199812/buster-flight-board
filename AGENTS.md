<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Flight data flows through `getFlightBoard` (src/lib/flights/flights.functions.ts) into the app's own `Flight` model; providers (sample, Swedavia) map into it so the UI never sees raw API shapes.
- The Swedavia FlightInfo v2 provider activates only when the `SWEDAVIA_FLIGHTINFO_KEY` secret exists and runs server-side only, so the key never reaches the browser; failures fall back to sample data with a notice.
- All flight times are formatted in Europe/Stockholm on server and client to avoid hydration mismatches.
- Board state (airport, tab, search, status, airline, earlier) lives in URL search params via `parseBoardSearch`, so views are shareable.
- The Avionio live widget is an iframe matching the active tab (departures or arrivals) and follows the selected airport; it is separate from the Buster board data, so filters do not apply to it.
