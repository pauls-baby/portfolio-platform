#!/usr/bin/env bash
# Stores the Grafana Cloud OTLP credentials as a Kubernetes secret for the OpenTelemetry collector,
# in the cluster of the current kubectl context. Prompts for the values; nothing is written to disk.
# Values: Grafana Cloud portal -> your stack -> OpenTelemetry -> Configure.
set -euo pipefail

NAMESPACE=portfolio
echo "Cluster: $(kubectl config current-context)"

read -r -p "OTLP endpoint: " OTLP_ENDPOINT
read -r -p "Instance ID: " OTLP_USER
read -r -s -p "API token: " OTLP_TOKEN
echo

kubectl create namespace "$NAMESPACE" --dry-run=client -o yaml | kubectl apply -f - > /dev/null
kubectl create secret generic grafana-cloud-otlp -n "$NAMESPACE" \
  --from-literal=endpoint="$OTLP_ENDPOINT" \
  --from-literal=username="$OTLP_USER" \
  --from-literal=password="$OTLP_TOKEN" \
  --from-literal=basicAuth="$(printf '%s:%s' "$OTLP_USER" "$OTLP_TOKEN" | base64 -w0)" \
  --dry-run=client -o yaml | kubectl apply -f -
unset OTLP_TOKEN
