# WhatsED Facilitator Portal

POC admin interface for the WhatsED WhatsApp AI micro-learning platform. Connects to a Xano backend.

## Stack

React 18 · Vite · React Router v6 · Axios · Tailwind CSS · Recharts.

## Setup

```bash
npm install
cp .env.example .env   # set VITE_XANO_BASE_URL
npm run dev
```

## Build

```bash
npm run build
```

Outputs to `dist/`. Deployable to Vercel out of the box (framework preset: Vite).

## Environment

| Var | Description |
| --- | --- |
| `VITE_XANO_BASE_URL` | Base URL of the Xano API group (e.g. `https://xxx.xano.io/api:abc`) |

## Routes

- `/login` — auth
- `/` — dashboard (auto-refreshes every 30s)
- `/courses` — course list
- `/courses/:id` — course detail + curriculum editor
- `/learners` — learner list with detail drawer
