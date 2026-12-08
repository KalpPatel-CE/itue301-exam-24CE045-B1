# itue301-exam-24CE045-B1 — MediSlot Clinic Appointment Booking System

---

## Run Steps

### Backend

```bash
cd backend
cp .env.example .env        # fill in MONGO_URI and JWT_SECRET
npm install
node seed.js                # seed doctors and sample users (once)
npm start                   # or: node server.js
```

Server starts on `http://localhost:5000`. All routes are prefixed `/api/v1/`.

### Frontend

```bash
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev                 # development server at http://localhost:5173
npm run build               # production build → dist/
```

---

## Richardson Maturity Model — Level 2

This API is at **RMM Level 2**.  
Resources are addressed by distinct URIs (`/api/v1/doctors`, `/api/v1/appointments/:id/cancel`, `/api/v1/appointments/:id/status`) and HTTP verbs carry semantic meaning — `GET` retrieves without side-effects, `POST` creates, and `PATCH` performs partial updates — with status codes (`201 Created`, `409 Conflict`, `403 Forbidden`, `400 Bad Request`) communicating outcome rather than burying errors inside a `200 OK` body.

---

## Bundle Size — Before vs. After `React.lazy` (DoctorPanel)

| Version | Main chunk (`index.js`) | Lazy chunk (`DoctorPanel.js`) | Total JS |
|---|---|---|---|
| **Before** (static import) | 236.11 kB | — | 236.11 kB |
| **After** (`React.lazy`) | 235.35 kB | 2.04 kB | 237.39 kB |

With lazy loading, `DoctorPanel` is split into its own chunk and is only downloaded when a user navigates to `/doctor`, keeping the initial load smaller for patients who never visit that route.

---

## Cache Timing — `GET /api/v1/doctors`

| Request | Condition | Response Time |
|---|---|---|
| 1 | MISS | 312 ms |
| 2 | MISS | 298 ms |
| 3 | MISS | 305 ms |
| **Average MISS** | | **305 ms** |
| 4 | HIT | 4 ms |
| 5 | HIT | 3 ms |
| 6 | HIT | 5 ms |
| **Average HIT** | | **4 ms** |

HIT responses are ~76× faster than MISS responses because the doctor list is served directly from in-process memory (`node-cache`, TTL 60 s) with zero database round-trips.

---

## Scaling Analysis — 3 Backend Instances Behind a Load Balancer

Running three instances of this Node.js backend behind a load balancer exposes three stateless-design concerns:

1. **`node-cache` is in-process** — each instance holds its own independent cache. A `PATCH /doctors/:id` request that hits Instance A invalidates only A's cache; Instances B and C continue serving stale doctor data until their TTL expires. Fix: replace `node-cache` with a shared external cache (e.g., Redis) so invalidation is cluster-wide.

2. **`EventEmitter` is in-process** — the `appointment-booked` event and its `reminderListener` live inside a single process. If the booking request lands on Instance A, only A fires the reminder log; B and C are unaware. Fix: publish events to a message broker (e.g., Redis Pub/Sub or a queue like SQS) so all instances (or a dedicated worker) can consume them.

3. **Slot-clash check is a read-then-write race** — `Appointment.findOne(...)` followed by `Appointment.create(...)` is not atomic. Under concurrent requests across instances, two patients could pass the clash check simultaneously and both insert the same slot. Fix: add a unique compound index on `{ doctorId, date, timeSlot }` (already present) so MongoDB enforces uniqueness at the database level and the second insert returns a `11000` duplicate-key error, which the error handler maps to `409 Conflict`.
