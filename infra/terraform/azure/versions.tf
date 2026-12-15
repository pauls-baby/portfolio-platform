terraform {
  required_version = ">= 1.6"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }

  # State lives in Azure Storage (created once by infra/scripts/bootstrap-tfstate.sh):
  # survives a lost laptop, is locked during runs and versioned.
  backend "azurerm" {
    resource_group_name  = "tfstate-rg"
    storage_account_name = "tfstatepaulsbaby"
    container_name       = "tfstate"
    key                  = "azure.tfstate"
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id

  # The student subscription has the needed providers registered by hand
  # (Microsoft.Compute, Microsoft.Network, Microsoft.DevTestLab); don't try to register dozens more.
  resource_provider_registrations = "none"
}
