# Terraform: Cloudflare Pages

Creates the Cloudflare Pages project that hosts the [portfolio website](../../../apps/portfolio/README.md) at **https://pauls-baby.pages.dev**.

It is a *direct-upload* project: Cloudflare does not build anything itself. The [`portfolio` workflow](../../../.github/workflows/portfolio.yml) builds the static site in GitHub Actions and uploads it with Wrangler. Terraform only owns the project and its settings.

## What it manages

| Resource | Details |
|---|---|
| `cloudflare_pages_project.portfolio` | name from `pages_project_name` (the site becomes `<name>.pages.dev`), production branch `main` |

Output: `pages_url`, the address of the site.

## Run

Requires a Cloudflare API token with permission to edit Pages, in the environment (never in a file):

```bash
cd infra/terraform/cloudflare
export CLOUDFLARE_API_TOKEN=...            # Cloudflare dashboard → My Profile → API Tokens
cp terraform.tfvars.example terraform.tfvars   # fill in cloudflare_account_id and pages_project_name
terraform init
terraform plan
terraform apply
```

`terraform.tfvars` is not committed.

## State

State is kept **locally** (`terraform.tfstate`, git-ignored): the module manages a single resource that is rarely touched. If the state file were lost, the project could be re-attached with `terraform import` instead of being recreated. The Azure part, which changes more and is also run from CI later, uses remote state instead (see [terraform/azure](../azure/README.md)).

## Deployments

Deployments are not managed here: every push to `main` that changes the website triggers the `portfolio` workflow, which needs two repository secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
