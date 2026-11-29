# RUN — interactive prototype

On-demand urban errands for Montréal (Griffintown + Downtown). *Anything. Anywhere. Now.*

Self-contained Vite + React + Tailwind app, separate from the DentConnect Next.js app at the repo root.

```bash
cd run
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/index.html — one self-contained file
```

Views (switch at the top, or via `#customer`, `#runner`, `#ops`):

- **Customer app**: request → simulated matching → store choice (closest / cheapest / pick) → pricing → confirmation (budget, substitutions) → live tracking with map, chat, cancel, rating and tip.
- **Runner app**: go online, accept or decline missions, shopping checklist with RUN card budget, receipt upload with simulated scan, delivery PIN (`4821`), problem reports.
- **Founders dashboard**: KPIs by range, missions by hour, live zone, unit economics, mission / runner / merchant tables, mission drawer actions.

The three views share one state: a request placed in the Customer app shows up as a live mission in the Runner app. Accepting it there lets the runner drive the customer's tracking, and the order appears in the dashboard. On screens 1280 px and wider, both phones sit side by side.

Merchants, runners, prices and metrics are fictional sample data. UI strings are structured for French (`src/data.ts` → `STRINGS`).

Code: `src/data.ts` (catalog, request parser, pricing), `src/store.tsx` (shared state and simulation clock), `src/customer.tsx`, `src/runner.tsx`, `src/admin.tsx`, `src/ui.tsx` (map, sheets, primitives).
