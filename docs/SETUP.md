# From zero to a running platform

An ordered checklist to set up the whole project from a fresh clone: the website on Cloudflare, the services built by CI, a local Kubernetes cluster, observability in Grafana Cloud and the public deployment on Azure. Each step links to the README with the details.

Rough time: 2–3 hours the first time, most of it waiting for accounts, images and clusters.

## 0. What you need

**Accounts** (all have free tiers or student offers; none needs a payment card for this project):

| Account | Used for |
|---|---|
| GitHub | code, CI (GitHub Actions), container images (GitHub Container Registry) |
| Cloudflare | hosting the website (Pages) |
| Grafana Cloud | traces, metrics, dashboard |
| Azure | the VM running the platform (e.g. Azure for Students) |

**Tools** on the laptop (Linux; versions used during development in brackets):

| Tool | Needed for |
|---|---|
| Git, Docker with Compose v2 | everything |
| Java 21 | building and testing the services locally |
| Node.js ≥ 18.18 (22) | the website |
| Terraform ≥ 1.6 | Cloudflare and Azure infrastructure |
| Ansible (core 2.16) + `ansible-lint` | configuring the VM |
| kubectl, Helm, k3d | Kubernetes, locally and on Azure |
| Azure CLI | logging in to Azure |

Machine: 8 GB of RAM is enough for one environment at a time (either Docker Compose or the local k3d cluster, not both).

## 1. Make it yours

Fork the repository, clone your fork, and replace the values that are unique to the original owner:

| Value | File(s) | Replace with |
|---|---|---|
| `ghcr.io/pauls-baby` | `infra/k8s/charts/pageview/values.yaml` | `ghcr.io/<your-github-user>` (lower case) |
| `https://pauls-baby.pages.dev` | `infra/k8s/charts/pageview/values.yaml` (`ALLOWED_ORIGINS`) | your website address |
| `tfstatepaulsbaby` | `infra/terraform/azure/versions.tf`, `infra/scripts/bootstrap-tfstate.sh` | a globally unique storage account name (3–24 lower-case letters/digits) |
| `pauls-portfolio` | `infra/terraform/azure/variables.tf` (`dns_label`) | a DNS label unique in your region |
| `swedencentral` | `infra/terraform/azure/variables.tf`, `bootstrap-tfstate.sh` | a region your subscription allows and that offers `Standard_B2ps_v2` (see step 7) |
| CV content | `apps/portfolio/app/cv.ts`, `apps/portfolio/public/profile.jpg` | your own |

Find any remaining occurrences:

```bash
grep -rn --exclude-dir=.git --exclude-dir=node_modules -e "pauls-baby" -e "tfstatepaulsbaby" -e "pauls-portfolio" .
```

Commit and push the changes.

## 2. Run it locally (Docker Compose)

The quickest check that everything builds and works. → [Root README: Run locally](../README.md#run-locally)

```bash
docker compose --profile apps up -d --build
curl -i -X POST localhost:8081/events -H 'Content-Type: text/plain' \
  -d '{"path":"/","sessionId":"setup-1","ts":"2026-01-01T12:00:00Z"}'
curl -s localhost:8083/stats/summary          # totalViews: 1
docker compose --profile apps down
```

## 3. CI and container images

Pushing to `main` runs the `services` workflow: tests (with Testcontainers) and multi-arch images pushed to `ghcr.io/<your-user>/pageview-{ingest,writer,stats}`.

1. Wait for the first `services` run to be green (Actions tab).
2. Make the three packages **public**: your GitHub profile → Packages → each package → Package settings → Change visibility → Public. Kubernetes pulls them without credentials.

## 4. Website on Cloudflare Pages

→ [infra/terraform/cloudflare](../infra/terraform/cloudflare/README.md)

1. Create a Cloudflare API token with permission to edit Pages; note your account ID.
2. Create the Pages project with Terraform:
   ```bash
   cd infra/terraform/cloudflare
   export CLOUDFLARE_API_TOKEN=...
   cp terraform.tfvars.example terraform.tfvars   # account ID, project name
   terraform init && terraform apply
   ```
3. In GitHub: Settings → Secrets and variables → Actions → **Secrets**: add the Cloudflare token and account ID under the names used in `.github/workflows/portfolio.yml`.
4. Push a change under `apps/portfolio/` (or re-run the `portfolio` workflow): the site goes live at `https://<project>.pages.dev`. Tracking and the statistics panel stay off until step 9.

## 5. Grafana Cloud

→ [infra/observability](../infra/observability/README.md)

1. Create a stack in an EU region.
2. Stack → OpenTelemetry → Configure: generate a token. Note the OTLP endpoint, the instance ID and the token (shown only once).
3. Import the dashboard: Dashboards → New → Import → `infra/observability/grafana/pageview-pipeline.json`.

## 6. Local Kubernetes (optional, recommended)

The same platform layer and chart as in the cloud, on your laptop. → [infra/k8s](../infra/k8s/README.md)

```bash
k3d cluster create portfolio --servers 1 --agents 0 -p "8080:80@loadbalancer"
bash infra/k8s/platform/install.sh               # operators, cert-manager, Kafka, PostgreSQL
bash infra/scripts/create-grafana-secret.sh      # prompts for the three Grafana values
helm upgrade --install pageview infra/k8s/charts/pageview --namespace portfolio --wait --timeout 10m
curl -s localhost:8080/stats/summary
```

Kafka can need several minutes after the first start; `kubectl get kafka -n kafka` shows `READY True` when it is up.

To try the website against it, create `apps/portfolio/.env.local` (see [apps/portfolio](../apps/portfolio/README.md#configuration)) and run `npm run dev`.

`k3d cluster stop portfolio` frees the memory and keeps the data.

## 7. Azure: one-time setup

→ [infra/terraform/azure](../infra/terraform/azure/README.md)

```bash
az login --tenant <tenant-id>                    # browser login; the directory may require MFA
az account show -o table                         # the right subscription?

# Which regions may you use, and which offer the ARM VM?
az policy assignment list --query "[].parameters" -o json
az vm list-skus --location <region> --size Standard_B2ps_v2 --resource-type virtualMachines -o table

az provider register --namespace Microsoft.Compute --wait
az provider register --namespace Microsoft.Network --wait
az provider register --namespace Microsoft.DevTestLab --wait

bash infra/scripts/bootstrap-tfstate.sh          # storage for Terraform state
ssh-keygen -t ed25519 -f ~/.ssh/portfolio_azure  # key for the VM

cd infra/terraform/azure
cp terraform.tfvars.example terraform.tfvars     # subscription ID, your IP (curl -s https://ifconfig.me)
terraform init
cd ../../..
make plan                                        # expect: 9 to add
```

Also install the Ansible collection used by the tests: `ansible-galaxy collection install -r infra/ansible/requirements.yml`.

## 8. Deploy

From the repo root. The VM costs credit from here on (≈ $0.07 per hour).

```bash
make deploy
```

This runs, in order (each step can also be run on its own):

| Target | Does | Check |
|---|---|---|
| `make infra` | Terraform: VM, network, firewall, DNS name | `Apply complete! Resources: 9 added` |
| `make cluster` | Ansible: hardening, k3s, kubeconfig | `failed=0`, node `Ready` |
| `make platform` | operators, cert-manager, Kafka, PostgreSQL | `Platform ready.` |
| `make grafana-secret` | Grafana credentials into the cluster | `Cluster: portfolio-azure` at the top |
| `make app` | services, gateway, collector, HTTPS | certificate `READY True` |

Check the public API:

```bash
export KUBECONFIG=$PWD/infra/ansible/kubeconfig/portfolio-azure.yaml
kubectl get certificate -n portfolio
curl -s https://<dns-label>.<region>.cloudapp.azure.com/stats/summary
```

## 9. Connect the website

1. GitHub → Settings → Secrets and variables → Actions → **Variables**:
   - `EVENTS_URL` = `https://<dns-label>.<region>.cloudapp.azure.com/events`
   - `STATS_URL` = `https://<dns-label>.<region>.cloudapp.azure.com/stats`
2. Re-run the `portfolio` workflow (or push a website change).
3. Open the website and scroll through it: the statistics panel in the Projects section turns green and shows the visit; `curl .../stats/top-pages` lists the sections.

## 10. Day to day

| Command | When |
|---|---|
| `make down` | after a demo: stops compute costs, keeps everything |
| `make up` | before a demo: same address and data, ready in about 5 minutes |
| `make status` | is it running, does the API answer? |
| `make infra` | after changing `terraform.tfvars`, e.g. a new IP address |
| `make destroy` | remove everything in Azure (the state storage stays) |

A nightly auto-shutdown stops a forgotten VM.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `az login` fails with "blocked by security defaults" | device-code login blocked: use `az login --tenant <id>` (browser) with MFA |
| SSH or `kubectl` to the VM times out | your public IP changed: update `admin_ip_cidr`, run `make infra` |
| Kafka not ready for several minutes after a restart | normal on small machines; the operator retries, the services reconnect by themselves |
| Pods stuck in `ImagePullBackOff` | the GHCR packages are still private (step 3), or CI has not published the commit being deployed |
| Certificate stays `READY False` | port 80 must be reachable from the internet for Let's Encrypt; `kubectl get challenges -n portfolio` shows the reason |
| Website panel says the backend is off | the VM is deallocated (`make up`), or `STATS_URL` is not set in the build |
