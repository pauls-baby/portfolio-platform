# Deployment and daily operation of the platform on Azure.
#   make help      lists everything
# First deployment:  make deploy   (= infra, cluster, platform, grafana-secret, app)
# Demo routine:      make up ... make down

SHELL := /bin/bash
.DEFAULT_GOAL := help

TF        := infra/terraform/azure
ANSIBLE   := infra/ansible
CHART     := infra/k8s/charts/pageview
RG        := portfolio-rg
VM        := portfolio-vm

# kubectl and helm in the targets below talk to the Azure cluster, never to the local k3d one
export KUBECONFIG := $(abspath $(ANSIBLE)/kubeconfig/portfolio-azure.yaml)

# Public DNS name of the VM (from Terraform) and the images to deploy:
# the last commit that changed the services, i.e. the newest images CI has published.
FQDN      = $(shell terraform -chdir=$(TF) output -raw fqdn 2>/dev/null)
IMAGE_TAG ?= sha-$(shell git log -1 --format=%H -- apps/pageview-ingest apps/pageview-writer apps/pageview-stats apps/spring-boot.Dockerfile .github/workflows/services.yml)

.PHONY: help plan infra cluster platform grafana-secret app deploy up down status ssh destroy

help: ## List the commands
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  make %-15s %s\n", $$1, $$2}'

plan: ## Show what Terraform would change (costs nothing)
	terraform -chdir=$(TF) plan

infra: ## Create or update the VM and network (from here on, the VM costs credit)
	terraform -chdir=$(TF) apply

cluster: ## Harden the VM and install k3s; saves the kubeconfig
	bash $(ANSIBLE)/make-inventory.sh
	cd $(ANSIBLE) && ansible-playbook playbooks/site.yml
	kubectl get nodes

platform: ## Operators, cert-manager, Kafka and PostgreSQL
	bash infra/k8s/platform/install.sh

grafana-secret: ## Store the Grafana Cloud credentials in the cluster (prompts)
	bash infra/scripts/create-grafana-secret.sh

app: ## Deploy services, gateway and collector, with HTTPS on the public name
	@test -n "$(FQDN)" || (echo "No VM found: run make infra first" && exit 1)
	helm upgrade --install pageview $(CHART) --namespace portfolio --wait --timeout 10m \
	  --set image.tag=$(IMAGE_TAG) \
	  --set image.pullPolicy=IfNotPresent \
	  --set gateway.host=$(FQDN) \
	  --set gateway.tlsSecret=pageview-tls \
	  --set observability.environment=azure
	@echo "API: https://$(FQDN)/stats/summary (the certificate can take a minute or two)"

deploy: infra cluster platform grafana-secret app ## Everything, from nothing to a running platform

up: ## Start the VM after "make down" (same IP, name and data)
	az vm start --resource-group $(RG) --name $(VM)
	@echo "Waiting for Kubernetes..." && sleep 30
	kubectl wait --for=condition=Ready node --all --timeout=300s
	@echo "Up. Pods may need a few more minutes: kubectl get pods -A"

down: ## Stop and deallocate the VM: no compute cost, data kept
	az vm deallocate --resource-group $(RG) --name $(VM)

status: ## VM power state and a request to the live API
	@az vm get-instance-view --resource-group $(RG) --name $(VM) \
	  --query "instanceView.statuses[?starts_with(code, 'PowerState')].displayStatus" -o tsv
	@curl -s --max-time 10 https://$(FQDN)/stats/summary && echo || echo "API not reachable"

ssh: ## Log in to the VM
	ssh -i ~/.ssh/portfolio_azure azureuser@$(FQDN)

destroy: ## Delete everything in Azure except the Terraform state storage
	terraform -chdir=$(TF) destroy
