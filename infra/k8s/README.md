# Kubernetes

Everything that runs the pipeline on Kubernetes. Tested locally on [k3d](https://k3d.io) (k3s in Docker) and deployed the same way to k3s on the Azure VM.

```
browser → Traefik (Ingress) → Tyk gateway → pageview-ingest → Kafka (Strimzi) → pageview-writer → PostgreSQL (CloudNativePG)
                                          → pageview-stats ─────────────────────────────────────────→ (read-only user)

all of them ──OpenTelemetry──► collector ──► Grafana Cloud
```

Two layers, installed in order:

| Layer | Folder | What it contains |
|---|---|---|
| Platform | [`platform/`](platform) | Strimzi and CloudNativePG operators, cert-manager with a Let's Encrypt issuer, the Kafka cluster with the `page-views` topic, PostgreSQL with a writer and a read-only user |
| Application | [`charts/pageview/`](charts/pageview) | Helm chart: the three services, the Tyk gateway with Redis, the OpenTelemetry collector, and the Ingress |

## Namespaces

| Namespace | Contents |
|---|---|
| `kafka` | Strimzi operator, Kafka cluster `events` |
| `cnpg-system` | CloudNativePG operator |
| `cert-manager` | cert-manager (HTTPS certificates on the public VM) |
| `portfolio` | PostgreSQL cluster `pageviews-db`, the services, Tyk, Redis, OpenTelemetry collector |

## Local cluster

Requires Docker, `kubectl`, `helm` and `k3d`.

```bash
# Cluster with one node; localhost:8080 goes to Traefik
k3d cluster create portfolio --servers 1 --agents 0 -p "8080:80@loadbalancer"

# Platform: operators (pinned versions), Kafka, PostgreSQL, generated passwords
bash infra/k8s/platform/install.sh

# Grafana Cloud credentials for the collector (see infra/observability/README.md),
# or skip observability with --set observability.enabled=false below

# Application
helm upgrade --install pageview infra/k8s/charts/pageview --namespace portfolio --wait --timeout 5m
```

Try it:

```bash
curl -i -X POST localhost:8080/events -H 'Content-Type: text/plain' \
  -d '{"path":"/","sessionId":"k8s-demo","ts":"2026-12-08T10:00:00Z"}'
curl -s localhost:8080/stats/summary
```

Stop and start the cluster without losing data: `k3d cluster stop portfolio` / `k3d cluster start portfolio`. Delete it entirely: `k3d cluster delete portfolio`.

## On Azure

The same two layers run on k3s on the Azure VM. From the repo root, `make platform` runs `install.sh` and `make app` installs the chart with the public name, HTTPS and the images of the newest service commit (see the [`Makefile`](../../Makefile)). The VM itself comes from [Terraform](../terraform/azure/README.md) and [Ansible](../ansible/README.md).

## Chart settings

Main values in [`charts/pageview/values.yaml`](charts/pageview/values.yaml):

| Value | Default | Purpose |
|---|---|---|
| `image.tag` | `latest` | image tag for all three services; pin a commit SHA for real deployments |
| `gateway.host` | empty | public hostname for the Ingress (empty = any host) |
| `gateway.tlsSecret` | empty | TLS secret for that host; with `host`, cert-manager fills it with a Let's Encrypt certificate (HTTPS) |
| `gateway.clusterIssuer` | `letsencrypt` | cert-manager issuer used for that certificate |
| `gateway.apis.*.ratePerSecond` | `20` | gateway rate limit per API, across all clients |
| `services.*.memory` | `384Mi` | memory request and limit per service |
| `observability.enabled` | `true` | OpenTelemetry collector and trace/metric export (needs the `grafana-cloud-otlp` secret) |
| `observability.environment` | `local` | `deployment.environment` attribute shown in Grafana |

## Design notes

- **Operators instead of hand-made StatefulSets.** Strimzi and CloudNativePG handle Kafka and PostgreSQL the way an expert would (configuration, restarts, certificates, users), from short declarative resources.
- **Pinned versions.** Operator chart versions live in `install.sh`, images in the manifests and chart, so every cluster gets exactly the same software. On Azure the services are deployed by commit SHA, never `latest`.
- **Automatic HTTPS.** cert-manager requests a Let's Encrypt certificate for the public name and renews it before it expires.
- **No passwords in git.** CloudNativePG generates the writer's password; `install.sh` generates the read-only user's password inside the cluster; the chart generates Tyk's admin secret once and keeps it.
- **Least privilege.** pageview-stats connects with a read-only database user. Pods run as non-root with no privilege escalation, all Linux capabilities dropped and (for the services) a read-only root filesystem.
- **Gateway in front.** Tyk enforces rate limits and a request size limit before traffic reaches the JVMs; its admin API is on a port that is never exposed.
- **Observable.** Every component reports to one in-cluster OpenTelemetry collector, the only holder of the Grafana credentials. See [infra/observability](../observability/README.md).
- **Sized for one small VM.** Memory limits: services 384 MiB each, Kafka 768 MiB, PostgreSQL 256 MiB, Tyk 192 MiB, collector 128 MiB, Redis 64 MiB.
