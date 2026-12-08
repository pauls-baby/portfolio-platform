# Portfolio Platform

Self-hosted, event-driven analytics behind my portfolio site. Everything is reproducible from code and runs on free tiers and student credits.

> **Status:** the full pipeline runs on Kubernetes (local k3s cluster) with CI-built images, an API gateway and end-to-end tracing in Grafana Cloud. Next: deployment to Azure with Terraform and Ansible, then connecting the live website.

## How it works

Every page view on the website travels through an event pipeline and ends up as visit statistics:

```mermaid
flowchart LR
  site["Portfolio website<br/>Next.js · Cloudflare Pages"] -->|page view| gw["Tyk API gateway<br/>rate and size limits"]
  gw --> ingest[pageview-ingest]
  ingest -->|"topic page-views"| kafka[("Kafka<br/>Strimzi")]
  kafka --> writer[pageview-writer]
  writer --> pg[("PostgreSQL<br/>CloudNativePG")]
  pg --> stats[pageview-stats]
  gw --> stats
  stats -->|visit counts| site
  gw & ingest & writer & stats -.->|OpenTelemetry| otel[Collector] -.-> grafana[Grafana Cloud]
```

1. The website's tracker sends an anonymous page-view event (path, referrer, random per-tab session ID, time).
2. The **Tyk gateway** enforces rate and size limits and forwards it.
3. **pageview-ingest** validates it and publishes it to Kafka, answering immediately.
4. **pageview-writer** consumes the events and stores them in PostgreSQL, ignoring duplicates.
5. **pageview-stats** serves totals, daily views and top pages from the database.

Kafka decouples receiving from storing: if the database is down, events wait in Kafka and are stored once it is back, without losing any.

## Observability

Each page view is one distributed trace across the gateway, both services and Kafka:

![A page view traced through Tyk, pageview-ingest, Kafka and pageview-writer](docs/images/pageview-grafana-traces.jpg)

A Grafana dashboard, kept in the repo as code, shows traffic, latency percentiles, Kafka throughput, errors and memory:

![Grafana dashboard of the page-view pipeline](docs/images/pageview-grafana-dashboard.jpg)

Details in [infra/observability](infra/observability/README.md).

## Components

| Component | What it does | Stack |
|---|---|---|
| [portfolio](apps/portfolio/README.md) | My online CV, live at [pauls-baby.pages.dev](https://pauls-baby.pages.dev) | Next.js 15, static export, Cloudflare Pages |
| [pageview-ingest](apps/pageview-ingest/README.md) | Receives page views over HTTP, publishes to Kafka | Java 21, Spring Boot 4 |
| [pageview-writer](apps/pageview-writer/README.md) | Stores events in PostgreSQL, idempotent with retries | Java 21, Spring Boot 4, Flyway |
| [pageview-stats](apps/pageview-stats/README.md) | Read-only statistics API | Java 21, Spring Boot 4 |
| [Kubernetes](infra/k8s/README.md) | Kafka, PostgreSQL, the services, gateway and collector | k3s, Helm, Strimzi, CloudNativePG, Tyk, Traefik |
| [Observability](infra/observability/README.md) | Traces and metrics | OpenTelemetry, Grafana Cloud (Tempo, Prometheus) |

## Repository layout

```
apps/
├── portfolio/                 website
├── pageview-ingest/           backend services (each with its own README and tests)
├── pageview-writer/
├── pageview-stats/
└── spring-boot.Dockerfile     shared image build for the Java services
infra/
├── k8s/
│   ├── platform/              operators, Kafka, PostgreSQL (install script)
│   └── charts/pageview/       Helm chart: services, Tyk, Redis, collector, Ingress
├── observability/grafana/     dashboard as code
├── terraform/                 Cloudflare Pages project, Azure VM (next)
├── ansible/                   server hardening and k3s (next)
└── scripts/
.github/workflows/             CI: website deploy, service tests and multi-arch images
docs/                          architecture decisions and screenshots
compose.yaml                   local stack without Kubernetes
```

## Run locally

**With Docker Compose** (quickest; requires Docker with Compose v2):

```bash
docker compose --profile apps up -d --build
curl -i -X POST localhost:8081/events -H 'Content-Type: text/plain' \
  -d '{"path":"/","sessionId":"demo-1","ts":"2026-12-08T18:00:00Z"}'
curl -s localhost:8083/stats/top-pages
```

`docker compose up -d` alone starts only Kafka and PostgreSQL, to run a service from source. Stop with `docker compose --profile apps down`.

**On Kubernetes** (the same setup as in the cloud): see [infra/k8s](infra/k8s/README.md). In short:

```bash
k3d cluster create portfolio --servers 1 --agents 0 -p "8080:80@loadbalancer"
bash infra/k8s/platform/install.sh
helm upgrade --install pageview infra/k8s/charts/pageview --namespace portfolio --wait
curl -s localhost:8080/stats/summary
```

## Engineering choices

- **Tested against real infrastructure.** Service tests start throwaway Kafka and PostgreSQL containers (Testcontainers), pinned to the same versions as the deployment.
- **At-least-once delivery, made safe.** Kafka can deliver an event twice; the writer's unique constraint and `ON CONFLICT DO NOTHING` make repeats harmless.
- **Operators for stateful software.** Strimzi and CloudNativePG run Kafka and PostgreSQL from short declarative resources, including users and certificates.
- **No secrets in git.** Database passwords are generated in the cluster; Grafana credentials exist only as a Kubernetes secret read by the collector.
- **Least privilege.** Non-root containers with read-only filesystems and no Linux capabilities; the statistics API uses a read-only database user.
- **Gateway in front.** Rate and size limits stop abuse before it reaches the JVMs; the gateway's admin API is never exposed.
- **Observable by default.** OpenTelemetry traces cross HTTP, the gateway and Kafka; latency histograms feed percentile dashboards; health checks are excluded so real traffic stands out.
- **Multi-architecture images.** CI builds for x86 and ARM, ready for the ARM VM on Azure.

## Roadmap

- [x] Portfolio website with Terraform-managed hosting and CI deployment
- [x] Backend services with tests against real containers
- [x] Container images and a local stack with Docker Compose
- [x] CI: tests, multi-architecture images pushed to GitHub Container Registry
- [x] Kubernetes: Helm chart, Strimzi (Kafka), CloudNativePG (PostgreSQL), Tyk gateway, Traefik Ingress
- [x] Observability: OpenTelemetry traces and metrics into Grafana Cloud, dashboard as code
- [ ] Azure: VM with Terraform, k3s with Ansible, HTTPS, website connected to the live pipeline
