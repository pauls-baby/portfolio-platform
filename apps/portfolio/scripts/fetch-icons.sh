#!/usr/bin/env bash
# Downloads the tech logos once into public/icons/ so the site serves them itself
# (no runtime dependency on the devicon CDN). Can be run from any folder.
set -uo pipefail
cd "$(dirname "$0")/.."   # always work inside apps/portfolio

D=https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons
OUT=public/icons
mkdir -p "$OUT"
missing=0

# get <file-name> <candidate> [<candidate> ...]  -> first one that downloads wins
# a candidate is a devicon path, or a full https:// URL
get() {
  local name=$1; shift
  for path in "$@"; do
    local url=$path
    [[ $url == https://* ]] || url="$D/$path"
    if curl -fsSL "$url" -o "$OUT/$name.svg" 2>/dev/null; then
      echo "ok       $name.svg  <- $path"
      return
    fi
  done
  rm -f "$OUT/$name.svg"
  echo "MISSING  $name.svg"
  missing=1
}

get aws            amazonwebservices/amazonwebservices-original-wordmark.svg \
                   amazonwebservices/amazonwebservices-plain-wordmark.svg \
                   amazonwebservices/amazonwebservices-original.svg \
                   amazonwebservices/amazonwebservices-plain.svg \
                   https://cdn.jsdelivr.net/gh/devicons/devicon@v2.15.1/icons/amazonwebservices/amazonwebservices-original-wordmark.svg \
                   https://api.iconify.design/devicon/amazonwebservices-wordmark.svg \
                   https://api.iconify.design/devicon/amazonwebservices.svg
get terraform      terraform/terraform-original.svg
get ansible        ansible/ansible-original.svg
get docker         docker/docker-original.svg
get kubernetes     kubernetes/kubernetes-original.svg kubernetes/kubernetes-plain.svg
get helm           helm/helm-original.svg
get githubactions  githubactions/githubactions-original.svg githubactions/githubactions-plain.svg
get gitlab         gitlab/gitlab-original.svg
get prometheus     prometheus/prometheus-original.svg
get grafana        grafana/grafana-original.svg
get kafka          apachekafka/apachekafka-original.svg
get java           java/java-original.svg
get spring         spring/spring-original.svg
get python         python/python-original.svg
get pytorch        pytorch/pytorch-original.svg
get typescript     typescript/typescript-original.svg
get postgresql     postgresql/postgresql-original.svg
get linux          linux/linux-original.svg
get nextjs         nextjs/nextjs-original.svg nextjs/nextjs-plain.svg

exit $missing
