# pageview-ingest

Receives page-view events from the [portfolio website](../portfolio/README.md) and publishes them to Kafka.

It is the entry point of the backend pipeline:

```
website (Tracker) → API gateway → pageview-ingest → Kafka topic "page-views" → pageview-writer → PostgreSQL → pageview-stats
```

## Stack

Java 21, Spring Boot 4 (Web, Validation, Kafka, Actuator), Maven wrapper. Requests run on virtual threads.

## API

### `POST /events`

Accepts `text/plain` or `application/json` with a JSON body:

```json
{
  "path": "/",
  "referrer": null,
  "sessionId": "4f6c1c9e-…",
  "ts": "2026-12-07T15:00:00Z"
}
```

| Field | Rules |
|---|---|
| `path` | required, starts with `/`, max 512 characters |
| `referrer` | optional, max 1024 characters |
| `sessionId` | required, max 64 characters (random per browser tab, no personal data) |
| `ts` | required, ISO-8601 timestamp from the browser |

| Response | When |
|---|---|
| `202 Accepted` | event is valid and handed to Kafka |
| `400 Bad Request` | malformed JSON or a field breaks the rules |
| `413 Content Too Large` | body over 4096 characters |

The event is published to the `page-views` topic with the session ID as key, so one visitor's events stay in order on one partition. The message adds `receivedAt`, the server's receive time.

### Health

`/actuator/health`, plus `/actuator/health/liveness` and `/actuator/health/readiness` for Kubernetes probes.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8081` | HTTP port |
| `KAFKA_BOOTSTRAP_SERVERS` | `localhost:9092` | Kafka address |
| `INGEST_TOPIC` | `page-views` | topic to publish to |

## Run locally

Start Kafka from the repo root (creates the `page-views` topic):

```bash
docker compose up -d
```

Then, from `apps/pageview-ingest`:

```bash
./mvnw spring-boot:run
```

Send an event and read it back from Kafka:

```bash
curl -i -X POST localhost:8081/events -H 'Content-Type: text/plain' \
  -d '{"path":"/","sessionId":"test-1","ts":"2026-12-07T15:00:00Z"}'

docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh \
  --bootstrap-server localhost:9092 --topic page-views \
  --from-beginning --property print.key=true --max-messages 1
```

To run the whole stack in containers instead, see [Run locally](../../README.md#run-locally) in the root README.

## Tests

```bash
./mvnw test
```

The controller tests are plain unit tests with a mocked Kafka template, so they need no broker and no Spring context.

## Design notes

- **Body read as text.** The website uses `navigator.sendBeacon` with `text/plain`, which avoids a CORS preflight request. The service parses the JSON itself.
- **Fire-and-forget publishing.** The browser never reads the response, and an occasional lost page view is acceptable for analytics. So the service answers `202` without waiting for Kafka's acknowledgement and only logs failures.
- **Fail fast when Kafka is down.** The producer waits at most 3 seconds for Kafka (`max.block.ms`) instead of the default 60, so requests don't pile up.
- **Strict input limits.** Size limits and the `/`-prefix rule keep junk and oversized data out of Kafka.
