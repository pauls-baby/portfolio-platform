#!/usr/bin/env bash
# Installs the platform layer into the current kubectl context:
# the Strimzi and CloudNativePG operators, cert-manager, Kafka with its topic, and PostgreSQL.
# Safe to re-run: every step creates or updates.
set -euo pipefail
cd "$(dirname "$0")"

# Pinned so every cluster (local k3d and the Azure VM) gets exactly the same versions
STRIMZI_VERSION=1.3.1
CNPG_VERSION=0.29.2
CERT_MANAGER_VERSION=v1.21.3

echo "==> Operators"
helm upgrade --install strimzi oci://quay.io/strimzi-helm/strimzi-kafka-operator \
  --version "$STRIMZI_VERSION" --namespace kafka --create-namespace --wait
helm repo add cnpg https://cloudnative-pg.github.io/charts > /dev/null 2>&1 || true
helm repo update cnpg > /dev/null
helm upgrade --install cnpg cnpg/cloudnative-pg \
  --version "$CNPG_VERSION" --namespace cnpg-system --create-namespace --wait

# cert-manager: gets free Let's Encrypt certificates for the public HTTPS address
helm repo add jetstack https://charts.jetstack.io > /dev/null 2>&1 || true
helm repo update jetstack > /dev/null
helm upgrade --install cert-manager jetstack/cert-manager \
  --version "$CERT_MANAGER_VERSION" --namespace cert-manager --create-namespace \
  --set crds.enabled=true --wait
kubectl apply -f cluster-issuer.yaml

echo "==> Namespace and secrets"
kubectl create namespace portfolio --dry-run=client -o yaml | kubectl apply -f -
# Password for the read-only stats user: generated once in the cluster, never stored in git
if ! kubectl get secret stats-reader-credentials -n portfolio > /dev/null 2>&1; then
  kubectl create secret generic stats-reader-credentials -n portfolio \
    --type=kubernetes.io/basic-auth \
    --from-literal=username=stats_reader \
    --from-literal=password="$(openssl rand -hex 24)"
fi

echo "==> Kafka and PostgreSQL"
kubectl apply -f kafka.yaml
kubectl apply -f postgres.yaml

echo "==> Waiting until ready (the first start can take a few minutes)"
kubectl wait kafka/events -n kafka --for=condition=Ready --timeout=600s
kubectl wait cluster/pageviews-db -n portfolio --for=condition=Ready --timeout=600s
kubectl get kafkatopic -n kafka
echo "Platform ready."
