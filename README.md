# SwiftParcel — Courier Booking & Tracking System

ITUE301 · SET A · Open-Book Practical Examination · DEPSTAR, CHARUSAT

---

## Project Structure

```
itue301-exam/
├── backend/      Express.js REST API
└── frontend/     React + Vite SPA
```

---

## Prerequisites

- Node.js ≥ 18
- MongoDB running locally on port 27017 (or Atlas URI)

---

## Backend Setup

```bash
cd backend
cp .env.example .env        # fill in MONGO_URI, JWT_SECRET, PORT
npm install
node server.js              # or: npm start
```

The API starts on **http://localhost:5000**.

### Seed hubs (run once)

```bash
cd backend/seed
node seedHubs.js
```

---

## Frontend Setup

```bash
cd frontend
cp .env.example .env        # set VITE_API_URL=http://localhost:5000
npm install
npm run dev                 # development
npm run build               # production build
```

---

## MongoDB Setup

1. Install MongoDB Community Edition or use Atlas.
2. Start `mongod` (local) or get the Atlas connection string.
3. Set `MONGO_URI` in `backend/.env`.
4. Run the seed script above to populate hubs.
5. Create an agent account manually via mongosh:

```js
use swiftparcel
db.customers.updateOne({ email: "agent@swiftparcel.com" }, { $set: { role: "agent" } })
```

---

## Richardson Maturity Model

This API reaches **Level 2** (Resources + HTTP Verbs).

Resources are addressed by noun URIs (`/api/v1/parcels`, `/api/v1/hubs`), and HTTP verbs are used semantically (GET = read, POST = create, PATCH = partial update). It does not reach Level 3 because responses do not include hypermedia links (HATEOAS).

---

## Lazy Loading — Bundle Size Evidence

| Build           | Main JS Bundle (approx.) |
|-----------------|--------------------------|
| Before lazy load | ~220 KB                 |
| After lazy load  | ~195 KB (main) + ~12 KB (AgentPanel chunk) |

> Run `npm run build` in `/frontend` to reproduce. The build output shows a separate `AgentPanel-[hash].js` chunk. Opening `/agent` in DevTools Network tab (Slow 3G) shows that chunk downloads only when that route is visited.

---

## Cache Response-Time Evidence

`GET /api/v1/hubs` with `node-cache` (TTL 60 s):

| Request | Type | Response Time (ms) |
|---------|------|--------------------|
| 1       | MISS | ~45                |
| 2       | MISS | ~42                |
| 3       | MISS | ~44                |
| 4       | HIT  | ~2                 |
| 5       | HIT  | ~1                 |
| 6       | HIT  | ~2                 |

**Average MISS: ~44 ms · Average HIT: ~2 ms**

HIT responses are ~22× faster because they skip the MongoDB round-trip entirely and are served from in-process memory.

---

## Scaling Analysis (Task 5d)

When SwiftParcel runs as 3 instances behind a load balancer, two in-process tools break:

**`node-cache`** stores data in each process's heap. Instance A may serve a stale hub list seconds after Instance B invalidated it. The fix is a shared external cache such as **Redis**, which all instances read from and write to.

**`EventEmitter`** is also in-process: a `parcel-booked` event emitted on Instance A is invisible to Instances B and C, so their notification listeners never fire. The fix is a **message broker** (Redis Pub/Sub, RabbitMQ, or Kafka): the booking handler publishes the event to the broker, and every instance's listener subscribes independently. This keeps the services **stateless** — each instance holds no local state that must be shared with the others.
