terraform {
  required_version = ">= 1.6"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.0"
    }
  }
  # Local state (git-ignored): this module only manages one Pages project.
}

# The API token is read from the CLOUDFLARE_API_TOKEN environment variable.
provider "cloudflare" {}

variable "cloudflare_account_id" {
  description = "Cloudflare account ID."
  type        = string
}

variable "pages_project_name" {
  description = "Pages project name; the site becomes <name>.pages.dev."
  type        = string
}

variable "production_branch" {
  description = "Git branch that counts as production."
  type        = string
  default     = "main"
}

# Direct-upload project: GitHub Actions builds and deploys the site with wrangler.
resource "cloudflare_pages_project" "portfolio" {
  account_id        = var.cloudflare_account_id
  name              = var.pages_project_name
  production_branch = var.production_branch
}

output "pages_url" {
  value = "https://${var.pages_project_name}.pages.dev"
}
