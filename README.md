# Startup Maturity Diagnostic — Frontend

Web interface for an adaptive diagnostic tool that identifies a startup's real maturity level using binary search over 6 stages (Ideation → Scale). Given a declared level, the app asks the minimum number of questions (≤ 21 in the worst case) to narrow the user's true level.

## Tech Stack

- **Next.js 16.2** (App Router) with **React 19**
- **TypeScript 5**
- **Tailwind CSS 4** + `tw-animate-css`
- **shadcn/ui** components built on **@base-ui/react**
- **ESLint 9** (`eslint-config-next`)

## Requirements

- **Node.js** ≥ 20
- **npm** (or pnpm / yarn / bun — `package-lock.json` is committed for npm)
- A running backend exposing the session API (see [API Contract](#api-contract)). By default the frontend expects it at `http://localhost:3001`.

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example env file and adjust the backend URL if needed:

```bash
cp .env.local.example .env.local
```

`.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

> `NEXT_PUBLIC_API_URL` must point to the backend that implements the session endpoints. Because it is prefixed with `NEXT_PUBLIC_`, it is exposed to the browser.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Production build

```bash
npm run build
npm run start
```

### 5. Lint

```bash
npm run lint
```

## Project Structure

```
app/
  layout.tsx              # Root layout (Geist fonts, pt-BR)
  page.tsx                # Home — declared-level picker, starts a session
  session/
    page.tsx              # Question flow driven by the adaptive API
    [id]/result/          # Final result page for a completed session
  globals.css             # Tailwind 4 theme tokens
components/
  ui/                     # shadcn/ui primitives (button, card, radio-group, ...)
lib/
  api.ts                  # fetch wrapper around NEXT_PUBLIC_API_URL
  types.ts                # Shared response/DTO types
  utils.ts                # cn() helper
```

## User Flow

1. **Home (`/`)** — user picks their declared maturity level (1–6). A session is created via `POST /sessions` and the first question is stored in `sessionStorage`.
2. **Session (`/session?id=<uuid>`)** — each answer is posted to `POST /sessions/:id/answers`; the backend returns the next question and updated `floor`/`ceiling` progress until `done: true`.
3. **Result (`/session/<uuid>/result`)** — fetches `GET /sessions/:id/result` and shows the final level plus trajectory.

## API Contract

The backend must expose:

| Method | Path                               | Description                                  |
| ------ | ---------------------------------- | -------------------------------------------- |
| POST   | `/sessions`                        | Body: `{ declared_level }` → `SessionStepResponse` |
| POST   | `/sessions/:id/answers`            | Body: `{ question_id, value }` → `SessionStepResponse` |
| GET    | `/sessions/:id/result`             | → `SessionResultResponse`                    |

Full TypeScript types live in `lib/types.ts`.

