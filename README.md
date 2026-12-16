# Portfolio Platform

Self-hosted, event-driven analytics behind my portfolio site. Everything is reproducible from code and runs on free tiers and student credits.

> **Status:** live on Azure. The website at [pauls-baby.pages.dev](https://pauls-baby.pages.dev) sends anonymous events through the pipeline to k3s on an ARM VM, and shows the results in a live panel. The backend runs on demand (demo-only hosting); when it is off, the website says so.

**Set it up yourself:** [docs/SETUP.md](docs/SETUP.md) walks from a fresh clone to a running platform.

## See it running

| Live statistics on the website, computed by this pipeline |
|---|
| ![Live statistics panel on the website](docs/images/live-stats-panel.jpg) |

| One page view as a distributed trace: Tyk → pageview-ingest → Kafka → pageview-writer |
|---|
| ![A page view traced through the gateway, both services and Kafka](docs/images/pageview-grafana-traces.jpg) |

| Grafana dashboard: traffic, latency, Kafka throughput, errors and memory |
|---|
| ![Grafana dashboard of the page-view pipeline](docs/images/pageview-grafana-dashboard.jpg) |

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

1. The website's tracker sends anonymous events: page loads, which CV sections are read, and clicks on outbound links (path, referrer, random per-tab session ID, time).
2. The **Tyk gateway** enforces rate and size limits and forwards it.
3. **pageview-ingest** validates it and publishes it to Kafka, answering immediately.
4. **pageview-writer** consumes the events and stores them in PostgreSQL, ignoring duplicates.
5. **pageview-stats** serves totals, daily activity and top sections from the database, shown live in a panel on the website.

Kafka decouples receiving from storing: if the database is down, events wait in Kafka and are stored once it is back, without losing any.

## Observability

Each page view is one distributed trace across the gateway, both services and Kafka, and a Grafana dashboard, kept in the repo as code, shows traffic, latency percentiles, Kafka throughput, errors and memory (screenshots in [See it running](#see-it-running)). Details in [infra/observability](infra/observability/README.md).

## Components

| Component | What it does | Stack |
|---|---|---|
| [portfolio](apps/portfolio/README.md) | My online CV, live at [pauls-baby.pages.dev](https://pauls-baby.pages.dev) | Next.js 15, static export, Cloudflare Pages |
| [pageview-ingest](apps/pageview-ingest/README.md) | Receives page views over HTTP, publishes to Kafka | Java 21, Spring Boot 4 |
| [pageview-writer](apps/pageview-writer/README.md) | Stores events in PostgreSQL, idempotent with retries | Java 21, Spring Boot 4, Flyway |
| [pageview-stats](apps/pageview-stats/README.md) | Read-only statistics API | Java 21, Spring Boot 4 |
| [Kubernetes](infra/k8s/README.md) | Kafka, PostgreSQL, the services, gateway and collector | k3s, Helm, Strimzi, CloudNativePG, Tyk, Traefik |
| [Observability](infra/observability/README.md) | Traces and metrics | OpenTelemetry, Grafana Cloud (Tempo, Prometheus) |
| [Terraform (Azure)](infra/terraform/azure/README.md) | VM, network, firewall, DNS name, nightly shutdown | Terraform, Azure (ARM VM, remote state) |
| [Ansible](infra/ansible/README.md) | Server hardening and k3s installation | Ansible |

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
├── terraform/
│   ├── cloudflare/            Cloudflare Pages project
│   └── azure/                 VM, network, firewall
├── ansible/                   server hardening and k3s, with a container test
└── scripts/                   state bootstrap, Grafana secret
.github/workflows/             CI: website deploy, service tests and multi-arch images
docs/                          architecture decisions and screenshots
compose.yaml                   local stack without Kubernetes
Makefile                       deployment to Azure and the demo routine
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

## Deploy to Azure

One small ARM VM in Azure runs k3s with the same platform layer and Helm chart as the local cluster. The `Makefile` drives everything:

```bash
make deploy    # Terraform (VM) → Ansible (hardening, k3s) → platform → Grafana secret → app with HTTPS
make down      # stop and deallocate the VM between demos: data kept, no compute cost
make up        # start it again: same address, same data
make status    # power state and a request to the live API
```

The backend runs on demand to save credit; a nightly auto-shutdown catches a forgotten VM. One-time setup and costs are in [infra/terraform/azure](infra/terraform/azure/README.md).

## Engineering choices

- **Tested against real infrastructure.** Service tests start throwaway Kafka and PostgreSQL containers (Testcontainers), pinned to the same versions as the deployment.
- **At-least-once delivery, made safe.** Kafka can deliver an event twice; the writer's unique constraint and `ON CONFLICT DO NOTHING` make repeats harmless.
- **Operators for stateful software.** Strimzi and CloudNativePG run Kafka and PostgreSQL from short declarative resources, including users and certificates.
- **No secrets in git.** Database passwords are generated in the cluster; Grafana credentials exist only as a Kubernetes secret read by the collector.
- **Least privilege.** Non-root containers with read-only filesystems and no Linux capabilities; the statistics API uses a read-only database user.
- **Gateway in front.** Rate and size limits stop abuse before it reaches the JVMs; the gateway's admin API is never exposed.
- **Observable by default.** OpenTelemetry traces cross HTTP, the gateway and Kafka; latency histograms feed percentile dashboards; health checks are excluded so real traffic stands out.
- **Multi-architecture images.** CI builds for x86 and ARM, ready for the ARM VM on Azure.
- **Infrastructure as code, end to end.** Terraform with remote, locked, versioned state; Ansible roles that can run repeatedly and are tested in a container; deployments pinned to the commit SHA CI built.
- **Hardened and cost-aware cloud.** SSH keys only, admin ports open to one IP, fail2ban and daily security updates; demo-only hosting with a nightly shutdown.
- **Privacy-friendly analytics.** No cookies, no IP addresses, no personal data; the website works the same with the backend switched off.

## Roadmap

- [x] Portfolio website with Terraform-managed hosting and CI deployment
- [x] Backend services with tests against real containers
- [x] Container images and a local stack with Docker Compose
- [x] CI: tests, multi-architecture images pushed to GitHub Container Registry
- [x] Kubernetes: Helm chart, Strimzi (Kafka), CloudNativePG (PostgreSQL), Tyk gateway, Traefik Ingress
- [x] Observability: OpenTelemetry traces and metrics into Grafana Cloud, dashboard as code
- [x] Website analytics: sections read and outbound links, live statistics panel
- [x] Azure as code: Terraform (VM, network, remote state), Ansible (hardening, k3s), cert-manager, Makefile
- [x] Live on Azure: k3s on an ARM VM, HTTPS with Let's Encrypt, website connected to the public pipeline

**Next**, among other ideas:

- [ ] Alerting in Grafana: errors, a writer falling behind on Kafka, no events while the backend is up
- [ ] Image vulnerability scanning in CI
- [ ] MLOps components on the same platform
