# PolyBuzz: Lowlit API

Vercel-hosted backend for **PolyBuzz: Lowlit**.

| Item | Value |
|------|-------|
| Vercel team | [`polybuzzlowlit-backend`](https://vercel.com/polybuzzlowlit-backend) |
| Stack | Next.js 15 App Router (Route Handlers) |
| Auth (current) | `Authorization: Bearer <userId>` or `X-User-Id` (Apple JWT next) |
| Persistence (current) | In-process memory + seed catalog (warm instances). Swap to Postgres/KV next. |

## Endpoints

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/api/health` | no | Health |
| GET | `/api/meta` | no | Genres, cities, bands, venues |
| GET | `/api/shows?city=&genres=` | no | Tonight list + promoted |
| GET | `/api/shows/:id` | no | Show detail + phase |
| POST | `/api/shows` | yes | Post Show (manager) |
| POST | `/api/session` | no | Create/dev session → token |
| GET/PATCH | `/api/profile` | yes | Profile |
| POST | `/api/rsvp` | yes | Going / Interested / none |
| POST | `/api/checkin` | yes | I’m inside |
| GET/POST | `/api/trail` | GET optional / POST yes | My Trail + afterglow |
| GET/POST | `/api/lighthouse/threads` | yes | Companion threads |
| GET/POST | `/api/lighthouse/messages` | yes | Companion chat |
| GET/POST | `/api/flares?action=credit\|spend` | yes | Ledger |
| POST | `/api/boost` | yes | Boost 24h/72h |
| GET/POST | `/api/claims` | yes | Claim band/venue |
| GET/POST | `/api/tips` | POST yes | Scene tips |
| POST | `/api/follow` | yes | Follow band/venue/user |
| POST | `/api/report` | yes | Report (+ optional block) |
| GET | `/api/inbox` | yes | Inbox |
| DELETE | `/api/user` | yes | Delete All Data (server side) |

## Local

```bash
cd backend
npm install
npm run dev
```

## Deploy (team scope)

```bash
cd backend
vercel link --yes --scope polybuzzlowlit-backend --project polybuzzlowlit-api
vercel --prod --scope polybuzzlowlit-backend --yes
```

## iOS base URL

After production deploy, set something like:

`https://polybuzzlowlit-api.vercel.app`

(Exact host is printed by `vercel --prod`.)
