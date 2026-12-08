# Observability

Traces and metrics for the page-view pipeline, sent with OpenTelemetry to Grafana Cloud (free tier).

```
tyk-gateway ──gRPC──┐
pageview-ingest ────┤
pageview-writer ────┼──OTLP──► OpenTelemetry Collector (in the cluster) ──► Grafana Cloud
pageview-stats ─────┘                                                        Tempo (traces)
                                                                             Prometheus (metrics)
```

## What is collected

| Source | Traces | Metrics |
|---|---|---|
| Tyk gateway | one span per request, plus a span per middleware (rate limit, size limit) | – |
| Spring Boot services | HTTP requests, Kafka send (ingest) and Kafka processing (writer) | HTTP requests with latency histograms, Kafka listener/producer, JVM, connection pool |

Trace context travels in HTTP headers (gateway → ingest) and in Kafka message headers (ingest → writer), so one page view is one trace across all of them.

![A page view traced through Tyk, pageview-ingest, Kafka and pageview-writer](../../docs/images/pageview-grafana-traces.jpg)

Health-check requests are not recorded (`ObservabilityConfig` in each service), so probes every few seconds don't drown real traffic.

## How it is wired

- **Services:** Spring Boot 4's OpenTelemetry starter. Export is **off** in `application.properties` (local runs and tests) and switched **on** by environment variables in the Helm chart.
- **Collector:** `otel/opentelemetry-collector` with a memory limiter and batching; defined in the Helm chart (`templates/collector.yaml`). It is the only component holding Grafana credentials.
- **Credentials:** a Kubernetes secret `grafana-cloud-otlp` (keys `endpoint`, `username`, `password`, `basicAuth`), created by hand and never stored in git.

Create the secret (values from Grafana Cloud → your stack → OpenTelemetry → Configure):

```bash
read -p "OTLP endpoint: " OTLP_ENDPOINT
read -p "Instance ID: " OTLP_USER
read -s -p "API token: " OTLP_TOKEN; echo
kubectl create secret generic grafana-cloud-otlp -n portfolio \
  --from-literal=endpoint="$OTLP_ENDPOINT" \
  --from-literal=username="$OTLP_USER" \
  --from-literal=password="$OTLP_TOKEN" \
  --from-literal=basicAuth="$(printf '%s:%s' "$OTLP_USER" "$OTLP_TOKEN" | base64 -w0)"
unset OTLP_TOKEN
```

## Dashboard

[`grafana/pageview-pipeline.json`](grafana/pageview-pipeline.json) is the dashboard as code. Import it in Grafana (**Dashboards → New → Import**) and pick the Prometheus data source in the dropdown at the top.

![Grafana dashboard of the page-view pipeline](../../docs/images/pageview-grafana-dashboard.jpg)

| Panel | Question it answers |
|---|---|
| Page views · Events stored · Rejected · Server errors | What happened in the selected time range? |
| Requests per minute | How much traffic, on which endpoint, with which status? |
| Latency (p50, p95) | How fast are the services for most and for nearly all requests? |
| Kafka: sent vs processed | Is the writer keeping up? (the lines should match) |
| Writer processing time (p95) | How long does storing one event take? |
| JVM heap used | Is memory within the 384 MiB container limit? |

## Useful TraceQL queries

```
{ resource.service.name = "tyk-gateway" }                                     # full page-view traces
{ resource.service.name = "pageview-ingest" && name =~ "http post /events.*" }
{ status = error }                                                           # anything that failed
{ duration > 100ms }                                                         # slow requests
```
