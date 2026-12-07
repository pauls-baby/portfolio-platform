# pageview-stats

Public, read-only API with visit statistics for the [portfolio website](../portfolio/README.md).

```
website (Tracker) → API gateway → pageview-ingest → Kafka topic "page-views" → pageview-writer → PostgreSQL → pageview-stats
```

## Stack

Java 21, Spring Boot 4 (Web, JDBC with `JdbcClient`, Actuator), PostgreSQL, Testcontainers for tests. Requests run on virtual threads.

## API

All endpoints are `GET`, return JSON and may be cached for 60 seconds (`Cache-Control: public, max-age=60`). Time ranges use the server's receive time, in UTC.

### `/stats/summary`

```json
{ "totalViews": 128, "uniqueSessions": 41, "viewsLast24Hours": 9 }
```

### `/stats/daily?days=30`

One entry per day, oldest first, including days with no views. `days`: 1–365, default 30.

```json
[ { "day": "2026-12-06", "views": 4 }, { "day": "2026-12-07", "views": 9 } ]
```

### `/stats/top-pages?days=30&limit=10`

Most viewed paths. `days`: 1–365, default 30. `limit`: 1–50, default 10.

```json
[ { "path": "/", "views": 97 }, { "path": "/projects", "views": 18 } ]
```

Out-of-range parameters are clamped to the allowed range instead of rejected.

Health: `/actuator/health`, `/actuator/health/liveness`, `/actuator/health/readiness`.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8083` | HTTP port |
| `DB_URL` | `jdbc:postgresql://localhost:5432/pageviews` | PostgreSQL JDBC URL |
| `DB_USER` / `DB_PASSWORD` | `app` / `app` | database credentials (local defaults only) |
| `ALLOWED_ORIGINS` | `https://pauls-baby.pages.dev,http://localhost:3000` | websites allowed to call the API from the browser (CORS) |

## Run locally

Start PostgreSQL from the repo root, and run [pageview-writer](../pageview-writer/README.md) once so its migration creates the table:

```bash
docker compose up -d
```

Then, from `apps/pageview-stats`:

```bash
./mvnw spring-boot:run

curl -s localhost:8083/stats/summary
curl -s "localhost:8083/stats/daily?days=7"
curl -s localhost:8083/stats/top-pages
```

## Tests

```bash
./mvnw test
```

The repository tests run the real SQL against PostgreSQL in a throwaway container (Testcontainers), pinned to the same version as `compose.yaml`. The table comes from `src/test/resources/schema.sql`, a copy of pageview-writer's migration. The controller tests are plain unit tests. Docker must be running.

To run the whole stack in containers instead, see [Run locally](../../README.md#run-locally) in the root README.

## Design notes

- **One owner per table.** pageview-writer creates and migrates `page_views`; this service only reads it. In Kubernetes it gets a read-only database user.
- **Aggregation in the database.** Counting, grouping and filling empty days (`generate_series`) happen in SQL, so only a few rows travel to the service.
- **Bounded queries.** `days` and `limit` are clamped, so a request can't trigger an unbounded scan.
- **Cacheable responses.** Statistics don't need to be live to the second; a 60-second cache shields the database from refreshes and repeated visits.
- **CORS limited to the website.** Only the listed origins may call the API from a browser, and only with `GET`.
