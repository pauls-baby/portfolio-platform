# pageview-writer

Reads page views from Kafka and stores them in PostgreSQL.

```
website (Tracker) → API gateway → pageview-ingest → Kafka topic "page-views" → pageview-writer → PostgreSQL → pageview-stats
```

## Stack

Java 21, Spring Boot 4 (Kafka, JDBC with `JdbcClient`, Flyway, Actuator), PostgreSQL, Testcontainers for tests.

## What it does

1. Consumes messages from the `page-views` topic as consumer group `pageview-writer`.
2. Parses each message and checks it is complete.
3. Inserts it into the `page_views` table. A duplicate is ignored.

The table is created by a Flyway migration (`src/main/resources/db/migration/V1__create_page_views.sql`), applied automatically at startup. Schema changes are new versioned SQL files, never edits to old ones.

| Column | Meaning |
|---|---|
| `path`, `referrer`, `session_id` | from the event |
| `viewed_at` | browser's clock (`ts`) |
| `received_at` | server's clock from pageview-ingest; used for statistics, since browser clocks can be wrong |

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8082` | HTTP port (health checks only) |
| `DB_URL` | `jdbc:postgresql://localhost:5432/pageviews` | PostgreSQL JDBC URL |
| `DB_USER` / `DB_PASSWORD` | `app` / `app` | database credentials (local defaults only) |
| `KAFKA_BOOTSTRAP_SERVERS` | `localhost:9092` | Kafka address |
| `WRITER_TOPIC` | `page-views` | topic to consume |

Health: `/actuator/health`, `/actuator/health/liveness`, `/actuator/health/readiness`.

## Run locally

Start Kafka and PostgreSQL from the repo root:

```bash
docker compose up -d
```

Then, from `apps/pageview-writer`:

```bash
./mvnw spring-boot:run
```

With [pageview-ingest](../pageview-ingest/README.md) also running, send an event and check the table:

```bash
curl -i -X POST localhost:8081/events -H 'Content-Type: text/plain' \
  -d '{"path":"/","sessionId":"test-1","ts":"2026-12-07T15:00:00Z"}'

docker compose exec postgres psql -U app -d pageviews -c "SELECT * FROM page_views;"
```

To run the whole stack in containers instead, see [Run locally](../../README.md#run-locally) in the root README.

## Tests

```bash
./mvnw test
```

The tests start real PostgreSQL and Kafka in throwaway Docker containers (Testcontainers), pinned to the same versions as `compose.yaml`. They cover storing, duplicates, malformed and incomplete messages, and a full round trip through Kafka. Docker must be running.

## Design notes

- **Idempotent writes.** Kafka guarantees delivery *at least once*, so a message can arrive twice (for example after a restart). A unique constraint on `(session_id, viewed_at, path)` plus `INSERT ... ON CONFLICT DO NOTHING` makes a repeat harmless.
- **No data loss when the database is down.** A failed insert is retried every 5 seconds until it succeeds; the Kafka offset is only committed after the row is stored. Spring's default would give up after 10 quick attempts and skip the message.
- **Poison messages don't block.** A malformed or incomplete message can never succeed, so it is logged and skipped instead of retried forever.
- **Plain SQL instead of an ORM.** The service only appends rows; one `INSERT` with `ON CONFLICT` is clearer and lighter than JPA, and memory is tight when several JVMs share one small VM.
- **Server time for statistics.** `received_at` is used for counting, since visitors' clocks can be wrong.
