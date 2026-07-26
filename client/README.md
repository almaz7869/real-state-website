# TERRAIN — Real Estate Website (React frontend)

React + Vite frontend for the Real Estate Website, built against the Spring Boot
backend in `../server`.

## Design

A distinct visual identity rather than a default template:
- **Palette:** ink navy, warm plaster background, verdigris (patinated copper) as
  the primary accent, brass as a secondary accent
- **Type:** Fraunces (display serif, used sparingly) + IBM Plex Sans (body) +
  IBM Plex Mono (prices, specs, addresses — set like ledger/blueprint annotations)
- **Signature element:** property cards styled as architectural index cards, with
  a mono-uppercase "stamp" label for property type

## Stack
- React 18 + Vite
- React Router v6
- Axios (with a JWT-attaching interceptor)
- React-Leaflet + Leaflet (free OpenStreetMap tiles, no API key needed)

## 1. Install dependencies
```bash
npm install
```

## 2. Configure the API URL
Copy `.env.example` to `.env` and point it at your running backend:
```bash
cp .env.example .env
```
```
VITE_API_BASE_URL=http://localhost:8080/api
```

## 3. Run the dev server
```bash
npm run dev
```
Opens on `http://localhost:3000`. Make sure the Spring Boot backend is running on
`http://localhost:8080` (or update `.env` to match), and that its CORS config
(`app.cors.allowed-origins` in `application.properties`) includes
`http://localhost:3000`.

## 4. Build for production
```bash
npm run build
```
Outputs static files to `dist/` — deploy to Vercel, Netlify, or any static host.

## What's implemented
- **Auth** — register (buyer or agent), login, JWT stored in `localStorage`,
  attached to every request automatically
- **Browse & search** — `/listings` with filters (location, price range, type,
  bedrooms, bathrooms, furnished, ready-to-move) and pagination, matching the
  Spring `Page` response shape
- **Property details** — image gallery, spec sheet, interactive Leaflet map,
  and an inquiry form that posts to `/api/inquiries` (works for anonymous
  visitors too, matching the backend's public endpoint)
- **Favorites** — heart-toggle on cards and detail pages, a dedicated
  `/favorites` page for signed-in users
- **Agent dashboard** — `/agent` lists an agent's own listings and the
  inquiries received on them; `/agent/properties/new` and `/edit` handle
  create/update plus image upload
- **Route protection** — `ProtectedRoute` gates favorites (any signed-in user)
  and the agent dashboard (AGENT/ADMIN role only)

## Not included (natural next steps)
- Google Maps integration as an alternative to Leaflet (swap `PropertyMap.jsx`)
- Property comparison view, EMI calculator, and price-drop notifications
  (bonus features from the original brief — pure frontend + a couple of small
  backend endpoints)
- Image lazy-loading beyond the native `loading="lazy"` already on cards
- Dark mode
