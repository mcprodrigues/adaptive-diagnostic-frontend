# KTH IRL · CRL — Frontend

Web interface for the adaptive **Customer Readiness Level (CRL)** diagnosis from the [KTH Innovation Readiness Level](https://kthinnovationreadinesslevel.com/) framework. Given a self-declared level (CRL 1–9), the app uses adaptive binary search to converge on the startup's real CRL with the minimum number of affirmatives, then enumerates the next level's affirmatives to surface a personalised roadmap.

## Tech Stack

- **Next.js 16.2** (App Router) with **React 19**
- **TypeScript 5**
- **Tailwind CSS 4** + `tw-animate-css`
- **shadcn/ui** components built on **@base-ui/react**
- **ESLint 9** (`eslint-config-next`)

## Requirements

- **Node.js** ≥ 20
- **npm**
- A running backend (`form-vrp/api-gateway`) exposing the KTH CRL session API. By default the frontend expects it at `http://localhost:3000`.

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

`.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or whichever port Next picks if the backend is on 3000 — typically 3001 in that case).

### 4. Production build

```bash
npm run build
npm run start
```

## Project Structure

```
app/
  layout.tsx                 # Root layout (Geist fonts, pt-BR)
  page.tsx                   # Home — CRL 1–9 declared-level picker
  session/
    page.tsx                 # Affirmative flow (Sim/Não), search + roadmap phases
    [id]/result/             # Final result: CRL + roadmap + trajectory
  globals.css                # Tailwind 4 theme tokens
components/ui/               # shadcn/ui primitives
lib/
  api.ts                     # fetch wrapper around NEXT_PUBLIC_API_URL
  types.ts                   # API DTO types (mirrors backend)
  levels.ts                  # CRL 1–9 metadata (short names, descriptions)
  utils.ts                   # cn() helper
```

## User flow

1. **Home (`/`)** — user picks their declared CRL (1–9); `POST /sessions { declared_level }` returns the first affirmative.
2. **Session (`/session?id=<uuid>`)** — each answer is `POST /sessions/:id/answers { question_id, passed }`. The header reflects the current `phase`:
   - **Busca** (`search`) — adaptive binary search; a single "Não" fails the level and lowers the ceiling.
   - **Roadmap** — once converged, enumerates all affirmatives of `final_level + 1` to map the gaps.
3. **Result (`/session/<uuid>/result`)** — `GET /sessions/:id/result` returns the final CRL, the personalised `roadmap.missing_affirmatives`, and the full `trajectory` (search + roadmap rows tagged separately).

## API Contract

The backend exposes (full Swagger at `/api/docs`):

| Method | Path                       | Body / Response                                                  |
| ------ | -------------------------- | ---------------------------------------------------------------- |
| POST   | `/sessions`                | `{ declared_level }` → `SessionStepResponse`                     |
| POST   | `/sessions/:id/answers`    | `{ question_id, passed }` → `SessionStepResponse`                |
| GET    | `/sessions/:id/result`     | → `SessionResultResponse` (includes `roadmap.missing_affirmatives`) |

Full TypeScript types live in `lib/types.ts`.
