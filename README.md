# Multiplayer Tic-Tac-Toe — Powered by Nakama

A production-ready, real-time multiplayer Tic-Tac-Toe game with server-authoritative game logic built on [Nakama](https://heroiclabs.com/nakama/).

## Live Links

| Resource | URL |
|---|---|
| Frontend (Vercel) | `https://YOUR_APP.vercel.app` |
| Nakama Server | `https://YOUR_NAKAMA.fly.dev` |
| Nakama Console | `https://YOUR_NAKAMA.fly.dev` (port 7351) |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     React Frontend                       │
│  (Vite + TypeScript + Tailwind + Zustand)               │
│                                                          │
│  AuthGate → Lobby → GameScreen → Leaderboard            │
│      ↓                                                   │
│  Nakama JS SDK (REST + WebSocket)                        │
└─────────────────────┬───────────────────────────────────┘
                       │  WebSocket (wss://)
                       │  REST (https://)
┌─────────────────────▼───────────────────────────────────┐
│                  Nakama Server                           │
│  (heroiclabs/nakama:3.22.0)                             │
│                                                          │
│  TypeScript Runtime Module                               │
│  ├── Match Handler (server-authoritative game loop)     │
│  ├── RPC Functions (create_match, find_match,           │
│  │                  get_leaderboard)                     │
│  ├── Storage Engine (player stats per user)             │
│  └── Leaderboards (global_wins, win_streak)             │
└─────────────────────┬───────────────────────────────────┘
                       │
┌─────────────────────▼───────────────────────────────────┐
│              PostgreSQL / CockroachDB                    │
│  (Nakama persistent storage)                             │
└─────────────────────────────────────────────────────────┘
```

### Design Decisions

**Server-Authoritative Architecture**
All game logic runs exclusively on the server inside Nakama's TypeScript runtime. The client sends move *intentions* (position index 0–8); the server validates, applies, and broadcasts the authoritative game state. Clients cannot manipulate the board.

**Match State Machine**
Each match progresses through phases: `waiting → playing → game_over`. Transitions are server-controlled and broadcast to all participants via WebSocket.

**OpCode Protocol**
Client↔server communication uses Nakama's `MatchData` envelope with numeric OpCodes:
- `1` GAME_STATE — full state sync (on join/reconnect)
- `2` MOVE_MADE — validated move applied
- `3` GAME_OVER — result with winner/draw
- `6` TIMER_TICK — per-second countdown (server → client)
- `101` MAKE_MOVE — move request (client → server)

**Matchmaking Strategy**
`rpcFindMatch` uses `nk.matchList` to find an open match (label `{"open":true}`) before creating a new one. Once two players join, the label updates to `{"open":false}`, preventing new players from joining. For production at scale, use `nk.matchmakerAdd` for true ELO-based queuing.

**Leaderboard + Stats**
Two Nakama leaderboards (`global_wins`, `win_streak`) store rankings. Detailed per-player stats (wins/losses/draws/streaks) are stored in Nakama's Storage Engine as JSON documents with optimistic concurrency control.

**Timer**
Turn timers are server-enforced (30s default). The server broadcasts `TIMER_TICK` every second and auto-forfeits the active player if the tick count exceeds the limit. Client renders a CSS-animated progress bar driven by server ticks — never by client clocks.

---

## Project Structure

```
lila/
├── nakama/                    # Nakama TypeScript runtime module
│   ├── src/
│   │   ├── index.ts           # Module entry: registers handlers & RPCs
│   │   ├── match/
│   │   │   ├── match_handler.ts   # Core match lifecycle
│   │   │   ├── match_state.ts     # State types + OpCodes
│   │   │   └── move_validator.ts  # Win/draw detection (pure functions)
│   │   ├── rpc/
│   │   │   ├── create_match.ts
│   │   │   ├── find_match.ts
│   │   │   └── get_leaderboard.ts
│   │   └── storage/
│   │       └── player_stats.ts
│   ├── esbuild.config.js      # Bundles TS → single JS for Nakama runtime
│   └── package.json
│
├── frontend/                  # React web app
│   ├── src/
│   │   ├── nakama/            # SDK wrappers (client, socket, types)
│   │   ├── store/             # Zustand global state
│   │   ├── hooks/             # useAuth, useMatch, useLeaderboard
│   │   └── components/        # UI components
│   └── vercel.json
│
└── docker/
    └── docker-compose.yml     # Local dev environment
```

---

## Setup & Installation

### Prerequisites

- Node.js 18+
- Docker + Docker Compose (for local Nakama)
- (Optional) fly.io CLI for deployment

### Local Development

**1. Build the Nakama module:**

```bash
cd nakama
npm install
npm run build
# Output: nakama/dist/index.js
```

**2. Start Nakama + PostgreSQL:**

```bash
cd docker
docker-compose up -d
# Nakama console: http://localhost:7351
# Nakama API:     http://localhost:7350
```

**3. Configure and start the frontend:**

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env if needed (defaults work for local Docker)
npm run dev
# Open: http://localhost:3000
```

### Testing Multiplayer Locally

Open two browser tabs to `http://localhost:3000`. Each tab gets its own device ID (stored in localStorage), so they authenticate as different players. Use "Quick Match" in both tabs — they'll be paired automatically.

To test private rooms:
1. Tab 1: "Create Room" → copy the match ID
2. Tab 2: "Join Room" → paste the match ID

---

## Deployment

### Deploy Nakama to fly.io

**1. Create a fly.io account and install the CLI:**
```bash
brew install flyctl
flyctl auth login
```

**2. Create the app:**
```bash
cd nakama
flyctl launch --name your-nakama-app --no-deploy
```

**3. Add a Postgres database:**
```bash
flyctl postgres create --name your-nakama-db
flyctl postgres attach your-nakama-db
```

**4. Create a `fly.toml` in the `nakama/` directory:**
```toml
app = "your-nakama-app"

[[services]]
  internal_port = 7350
  protocol = "tcp"

  [[services.ports]]
    port = 443
    handlers = ["tls", "http"]

  [[services.ports]]
    port = 80
    handlers = ["http"]
```

**5. Build and deploy:**
```bash
npm run build
flyctl deploy --dockerfile ../docker/Dockerfile.nakama
```

### Deploy Frontend to Vercel

```bash
cd frontend

# Install Vercel CLI
npm i -g vercel

# Set environment variables in Vercel dashboard:
# VITE_NAKAMA_HOST = your-nakama-app.fly.dev
# VITE_NAKAMA_PORT = 443
# VITE_NAKAMA_KEY  = defaultkey (or your custom server key)
# VITE_NAKAMA_USE_SSL = true

vercel --prod
```

---

## API / Server Configuration

### Nakama RPC Endpoints

| RPC ID | Method | Payload | Response |
|---|---|---|---|
| `find_match` | GET | `{"timerEnabled": true}` | `{"matchId": "uuid"}` |
| `create_match` | GET | `{"timerEnabled": true}` | `{"matchId": "uuid"}` |
| `get_leaderboard` | GET | `{"leaderboardId": "global_wins", "limit": 20}` | `{"records": [...], "ownerRecord": {...}}` |

### WebSocket Match Messages

#### Client → Server

| OpCode | Payload |
|---|---|
| `101` (MAKE_MOVE) | `{"position": 0}` (0–8, row-major) |
| `102` (REMATCH_REQUEST) | `{}` |

#### Server → Client

| OpCode | Payload |
|---|---|
| `1` (GAME_STATE) | Full board + players + phase |
| `2` (MOVE_MADE) | New board + active player |
| `3` (GAME_OVER) | Winner/draw + winning line |
| `6` (TIMER_TICK) | `{"secondsRemaining": N, "activePlayer": "uuid"}` |
| `7` (TIMEOUT_FORFEIT) | `{"forfeitedPlayer": "uuid"}` |

### Nakama Server Configuration

| Parameter | Default | Notes |
|---|---|---|
| `--socket.server_key` | `defaultkey` | Change in production |
| `--runtime.path` | `/nakama/data/modules` | Where `dist/index.js` is placed |
| `--runtime.js_entrypoint` | `index.js` | Entry file name |
| Tick rate | 5/sec | Configured per-match in `matchInit` |
| Timer duration | 30s | `MOVE_TIMEOUT_SEC` in `match_state.ts` |

---

## Features

| Feature | Status |
|---|---|
| Server-authoritative game logic | ✅ |
| Real-time WebSocket updates | ✅ |
| Auto matchmaking (quick match) | ✅ |
| Private rooms with room codes | ✅ |
| Player disconnect handling | ✅ |
| Timed mode (30s/turn) | ✅ |
| Auto-forfeit on timeout | ✅ |
| Rematch system | ✅ |
| Global leaderboard (wins) | ✅ |
| Concurrent game sessions | ✅ (Nakama match isolation) |
| Responsive mobile UI | ✅ |
| Session persistence | ✅ (localStorage) |
