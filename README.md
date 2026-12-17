# NetShield X

A complete, responsive cybersecurity dashboard built with React 19, TypeScript, Tailwind CSS, Lucide icons, Recharts, and Vite.

See [Use Cases and Workflows](docs/USE_CASES_AND_WORKFLOWS.md) for the actor model, use case catalogue, user journeys, workflow diagrams, and acceptance scenarios. A standard [UML use case source](docs/diagrams/use-cases.puml) is included.

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

```sh
npm run build   # Typecheck and produce dist/
npm run preview # Serve the production build
npm run typecheck # Strict TypeScript verification
npm run format:check # Check consistent source formatting
```

On Windows, `npm.cmd` can be used in place of `npm` if your PowerShell execution policy blocks npm.ps1.

## Explore the demo

- **Overview:** Derived metrics, traffic ranges, threat severity, recent events, device health, and a four-stage simulated security scan.
- **Threats:** Search by name, ID, source, or device; filter severity/status; sort columns; paginate; export CSV; investigate, resolve, or simulate a source block.
- **Network:** Upload/download charts, range controls, searchable connections, protocol filtering, bandwidth sorting, pagination, simulated blocks, and a shared blocked list.
- **Devices:** Grid/list inventory, search, health filters, details, related threats, and simulated block/unblock. Blocked devices' connections appear blocked across Network and Reports.
- **Reports:** Security, device, connection, and summary previews with preset/custom date ranges and actual CSV downloads containing the selected data. Device reports use last-seen dates; security/connection reports use event timestamps.
- **Settings:** Profile validation, notifications, accent colors, compact density, reduced motion, saved demo security preferences, and a confirmed demo reset.

Use the global search (Ctrl/Cmd+K), notification center, collapsible navigation, or mobile menu to move through the workspace. Dialogs support Escape, focus trapping, and focus restoration. Tables scroll horizontally on narrow displays.

## Data and persistence

All events, devices, network activity, scans, and security actions are **simulations**. The application never scans a network, contacts listed addresses, changes a firewall, sends email, or monitors real devices. Email/weekly report/automatic scan settings are saved demo preferences; they do not schedule real jobs. In-app feedback and the critical-only notification filter are functional.

The sample generator creates 24 devices, 32 security events, and 22 connections with relative timestamps. One shared React context derives counts and updates every page when actions occur. Traffic is deterministic illustrative data with selectable ranges. Refreshing preserves actions, profile, preferences, and scan results in `localStorage` under `netshield-x-demo-v1`. Navigation collapse and read notifications use separate keys. **Settings → Reset demo data** restores a fresh sample dataset and defaults. Storage failures show an accessible recovery banner; render failures expose reload/restore actions.

CSV files use quoted, escaped cells, UTF-8 with BOM, and current shared state. Downloads run entirely in your browser; no data is sent to a server. The interface uses Google Fonts when available and a system sans-serif fallback when offline.

## Project structure

```text
src/
  components/       Shared UI, accessible dialogs, simulated scan
  data/             Deterministic mock dataset and traffic series
  lib/              Date, CSV, and health helpers
  pages/            All six dashboard pages
  store/            Shared demo state and persistence
  App.tsx           App shell, hash navigation, search, notifications
  index.css         Design system, responsive styles, Tailwind
  main.tsx          Entry point and error boundary
  types.ts          Typed domain models
```

Hash navigation works on static hosting without server routing configuration. Deploy `dist/` after building. No API keys or environment variables are required.
