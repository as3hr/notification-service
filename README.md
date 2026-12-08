# Notification Service

TypeScript, Express, Postgres, BullMQ (Redis).

## Architecture

```
POST /notify ──> Postgres (event + one delivery per device)
                    │  queue only deliveries whose turn has come
                    v
                 BullMQ ──> worker ──> push gateway
                               │
                               └─> save result, queue the next one, or retry later
```

- **Postgres is the source of truth.** Pending deliveries are re-queued on startup and every 30s.
- **Ordering is per device.** A normal event waits for all older pending ones. A high priority event waits only for older high ones.
- **Duplicates** are blocked by a unique `event_id`, one delivery per event and device, and a fixed job id. A hard kill can still resend pushes that were in flight.
- **Failures** are retried with backoff for 5 minutes. A `410` removes the device.

## Structure

```
src/
  index.ts               startup and recovery timer
  app.ts                 routes
  modules/
    events/              POST /notify, GET /events/:event_id
    devices/             POST /devices, DELETE /devices/:token
    deliveries/          ordering rule and queueing
    callbacks/           POST /callback
    stats/               GET /stats
  worker/                sends pushes, handles retries
  notification_gateway/  gateway client
  config/ middlewares/ utils/
init.sql                 database schema
```

## Run

Needs Node 22.9+, Docker, and the push gateway on `localhost:9000`.

```bash
cp .env.example .env
docker compose up -d
npm install
npm start
```

The service runs on `http://localhost:8080`. To register test devices, run `bash seed.sh` in a second terminal.

## Debugging

```bash
curl localhost:8080/events/<event_id>   # status, attempts and last error per device
curl localhost:8080/stats               # counts, latency, backlog
grep <event_id> service.log             # every push attempt
```