#!/usr/bin/env bash
# One-time setup: an Azure Storage account that holds Terraform's state for infra/terraform/azure.
# Remote state survives a lost laptop, is locked while someone runs Terraform, and is versioned.
# Safe to re-run: every command creates or leaves things as they are.
# Cost: a few cents per month (one small blob).
set -euo pipefail

LOCATION=swedencentral
RESOURCE_GROUP=tfstate-rg
STORAGE_ACCOUNT=${STORAGE_ACCOUNT:-tfstatepaulsbaby} # globally unique, 3-24 lowercase letters/digits
CONTAINER=tfstate

echo "Subscription: $(az account show --query name -o tsv)"

az provider register --namespace Microsoft.Storage --wait

az group create --name "$RESOURCE_GROUP" --location "$LOCATION" \
  --tags project=portfolio-platform purpose=terraform-state -o none

if ! az storage account show --name "$STORAGE_ACCOUNT" --resource-group "$RESOURCE_GROUP" -o none 2> /dev/null; then
  az storage account create --name "$STORAGE_ACCOUNT" --resource-group "$RESOURCE_GROUP" \
    --location "$LOCATION" --sku Standard_LRS --kind StorageV2 \
    --min-tls-version TLS1_2 --allow-blob-public-access false --https-only true -o none
fi

# Keep old versions of the state file, so a bad apply can be rolled back
az storage account blob-service-properties update --account-name "$STORAGE_ACCOUNT" \
  --resource-group "$RESOURCE_GROUP" --enable-versioning true -o none

KEY=$(az storage account keys list --account-name "$STORAGE_ACCOUNT" \
  --resource-group "$RESOURCE_GROUP" --query "[0].value" -o tsv)
az storage container create --name "$CONTAINER" --account-name "$STORAGE_ACCOUNT" \
  --account-key "$KEY" -o none

echo "Terraform state storage ready:"
echo "  resource group:  $RESOURCE_GROUP"
echo "  storage account: $STORAGE_ACCOUNT"
echo "  container:       $CONTAINER"
