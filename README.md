# Order Execution Engine

Full-stack playground for experimenting with real-time order routing. The backend exposes a Fastify HTTP API, pushes execution updates over WebSockets, and runs a BullMQ worker that simulates DEX fills against Raydium/Meteora. The frontend is a tiny React dashboard that lets you submit mock orders and watch the order lifecycle stream in live.

## Project Layout

- `backend/` — Fastify API, BullMQ queue/worker, Redis + Postgres integrations, and WebSocket status broadcasting
- `frontend/` — React + Vite dashboard for creating orders and tailing execution logs

## Prerequisites

- Node.js 20+
- Redis 6+ (local or managed)
- PostgreSQL 14+
- pnpm/npm (examples below use `npm`)

## Backend Setup

1. Install dependencies
   ```bash
   cd /Users/mehulkassi/Desktop/p2/backend
   npm install
   ```
2. Configure environment variables. The code expects a `.env` file that at least defines:
   ```
   PORT=4000
   DATABASE_URL=postgresql://<user>:<pass>@<host>:<port>/<db>?sslmode=require
   REDIS_URL=redis://127.0.0.1:6379
   SOLANA_CLUSTER=devnet
   ```
   `DATABASE_URL` is required at runtime. `REDIS_URL` and `PORT` have sensible defaults but you’ll typically point them at your local services. Make sure the `orders` table exists with the columns used inside `src/config/db.ts`.
3. Run the API + worker (the worker boots inside `src/index.ts`)
   ```bash
   npm run dev
   ```
   - `POST /api/orders/execute` enqueues a market order and returns `{ orderId }`
   - `GET  /ws/orders?orderId=<id>` upgrades to a WebSocket that streams `pending → routing → building → submitted → confirmed` status messages (or `failed`)

### Tech Stack (Backend)

- [Fastify](https://www.fastify.dev/) for HTTP + WebSocket transport
- [BullMQ](https://docs.bullmq.io/) backed by Redis for job orchestration
- PostgreSQL via `pg` for order persistence
- Mock DEX router (`src/dex/mockDexRouter.ts`) that simulates quotes/fills across Raydium and Meteora
- Status fan-out handled by `src/core/statusPublisher.ts`

## Frontend Setup

1. Install dependencies
   ```bash
   cd /Users/mehulkassi/Desktop/p2/frontend
   npm install
   ```
2. Run the Vite dev server
   ```bash
   npm run dev
   ```
   The app defaults to `http://localhost:5173` and assumes the backend API/websocket live at `http://localhost:4000`. Update the URLs in `src/App.tsx` if you run the backend on a different host/port.

## API + WebSocket Reference

- `POST /api/orders/execute`
  ```json
  {
    "tokenIn": "SOL",
    "tokenOut": "USDC",
    "amount": 1,
    "side": "buy",
    "type": "market"
  }
  ```
  Response:
  ```json
  { "orderId": "a5c7..." }
  ```
- WebSocket: `ws://<host>:<port>/ws/orders?orderId=<uuid>`
  - Messages are JSON blobs like `{"orderId":"…","status":"routing","dex":"raydium"}`.

## Testing

Lightweight unit tests live in `backend/tests`. A formal runner isn’t wired up yet; bring your preferred framework (Jest/Vitest) or wire one into `package.json`.

## Troubleshooting

- **WebSocket handler never fires** — ensure you only register `@fastify/websocket` once (already done in `src/server.ts`), and that you’re hitting the `/ws/orders` route with `?orderId=…`.
- **Jobs stuck in `waiting`** — verify Redis connectivity and that the worker launched (look for “BullMQ worker started” logs from `startOrderWorker()`).
- **Database errors** — confirm `DATABASE_URL` points to a Postgres instance with an `orders` table seeded with the expected columns.

