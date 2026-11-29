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

**Request engine** (`analyze()` in `src/data.ts`, English and French):

- Brands: "a white Uniqlo shirt" sends the runner to the nearest store that sells the brand (Uniqlo, Zara, H&M, Simons, Aritzia, Lululemon, Nike, Adidas, Apple, Best Buy, Sephora, Indigo, SAQ, Starbucks, Tim Hortons).
- Generic items ("a black hoodie") list every nearby shop that carries them; unknown items ("a vintage brass lamp") are still accepted: the runner locates them and confirms with a photo.
- Extracts colour, size (asks for it when missing), quantity, max budget ("under $60", "moins de 60"), deadline ("before 2 pm", "avant 14h") and destination ("to my office", "au bureau" → Work address).
- Photo approval in store before paying, Now / Priority / Scheduled delivery, ID check for alcohol, photo search from the home screen (recognition simulated).
- Founders dashboard adds demand signals: most requested brands (partnership leads) and requests outside the catalogue.

Brand names only identify where a runner shops; no affiliation is implied.

The three views share one state: a request placed in the Customer app shows up as a live mission in the Runner app. Accepting it there lets the runner drive the customer's tracking, and the order appears in the dashboard. On screens 1280 px and wider, both phones sit side by side.

Merchants, runners, prices and metrics are fictional sample data. UI strings are structured for French (`src/data.ts` → `STRINGS`).

Code: `src/data.ts` (catalog, request parser, pricing), `src/store.tsx` (shared state and simulation clock), `src/customer.tsx`, `src/runner.tsx`, `src/admin.tsx`, `src/ui.tsx` (map, sheets, primitives).
