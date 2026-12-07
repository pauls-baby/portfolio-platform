# Portfolio Platform

Self-hosted, event-driven analytics behind my portfolio site. Everything is reproducible from code and runs on free tiers and student credits.

> **Status:** the website and the three backend services run locally, in containers. Next: CI-built images, Kubernetes, observability, then deployment to Azure.

## How it works

Every page view on the website travels through an event pipeline and ends up as visit statistics:

```mermaid
flowchart LR
  site["Portfolio website<br/>Next.js · Cloudflare Pages"] -->|page view| gw["API gateway<br/>Tyk · planned"]
  gw --> ingest[pageview-ingest]
  ingest -->|"topic page-views"| kafka[(Kafka)]
  kafka --> writer[pageview-writer]
  writer --> pg[(PostgreSQL)]
  pg --> stats[pageview-stats]
  stats -->|visit counts| site
```

1. The website's tracker sends an anonymous page-view event (path, referrer, random per-tab session ID, time).
2. **pageview-ingest** validates it and publishes it to Kafka, answering immediately.
3. **pageview-writer** consumes the events and stores them in PostgreSQL, ignoring duplicates.
4. **pageview-stats** serves totals, daily views and top pages from the database.

Kafka decouples receiving from storing: if the database is down, events wait in Kafka and are stored once it is back, without losing any.

## Components

| Component | What it does | Stack |
|---|---|---|
| [portfolio](apps/portfolio/README.md) | My online CV, live at [pauls-baby.pages.dev](https://pauls-baby.pages.dev) | Next.js 15, static export, Cloudflare Pages |
| [pageview-ingest](apps/pageview-ingest/README.md) | Receives page views over HTTP, publishes to Kafka | Java 21, Spring Boot 4 |
| [pageview-writer](apps/pageview-writer/README.md) | Stores events in PostgreSQL, idempotent with retries | Java 21, Spring Boot 4, Flyway |
| [pageview-stats](apps/pageview-stats/README.md) | Read-only statistics API | Java 21, Spring Boot 4 |
| Kafka | Event log between the services | Apache Kafka 4 (KRaft, no ZooKeeper) |
| PostgreSQL | Stores page views | PostgreSQL 17 |

## Repository layout

```
apps/
├── portfolio/                 website
├── pageview-ingest/           backend services (each with its own README and tests)
├── pageview-writer/
├── pageview-stats/
└── spring-boot.Dockerfile     shared image build for the Java services
infra/
├── terraform/                 Cloudflare Pages project, Azure VM (planned)
├── ansible/                   server hardening and k3s (planned)
└── scripts/
docs/                          architecture decisions and diagrams
compose.yaml                   local stack
```

## Run locally

Requires Docker with Compose v2. Everything runs from the repo root.

**Everything in containers** (builds the three service images on first run):

```bash
docker compose --profile apps up -d --build
docker compose --profile apps ps        # wait until the services are "healthy"
```

Send a page view and read the statistics:

```bash
curl -i -X POST localhost:8081/events -H 'Content-Type: text/plain' \
  -d '{"path":"/","sessionId":"demo-1","ts":"2026-12-07T18:00:00Z"}'

curl -s localhost:8083/stats/top-pages
```

**Only Kafka and PostgreSQL**, to run a service from source while working on it (see its README):

```bash
docker compose up -d
```

Stop everything with `docker compose --profile apps down`. Add `-v` to also delete the database.

Each Java service is capped at 384 MB and Kafka's heap at 512 MB, so the full stack fits on a laptop with 8 GB of RAM.

## Engineering choices

- **Tested against real infrastructure.** Service tests start throwaway Kafka and PostgreSQL containers (Testcontainers), pinned to the same versions as the local stack.
- **At-least-once delivery, made safe.** Kafka can deliver an event twice; the writer's unique constraint and `ON CONFLICT DO NOTHING` make repeats harmless.
- **Small, unprivileged images.** Multi-stage builds ship only a JRE and the app, in layers that keep rebuilds fast, running as a non-root user.
- **Infrastructure as code.** The Cloudflare Pages project is managed by Terraform and deployed by GitHub Actions.

## Roadmap

- [x] Portfolio website with Terraform-managed hosting and CI deployment
- [x] Backend services with tests against real containers
- [x] Container images and a local stack with Docker Compose
- [ ] CI: test, build multi-architecture images, push to GitHub Container Registry
- [ ] Kubernetes: Helm charts, Strimzi (Kafka), CloudNativePG (PostgreSQL), Tyk gateway
- [ ] Observability: OpenTelemetry traces and metrics into Grafana Cloud
- [ ] Azure: VM with Terraform, k3s with Ansible, website connected to the live pipeline
