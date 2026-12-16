# Terraform: Azure VM

Creates the single VM the platform runs on in the cloud, plus its network. k3s and everything above it are installed afterwards by [Ansible](../../ansible/README.md) and the [Kubernetes setup](../../k8s/README.md); the [`Makefile`](../../../Makefile) runs all of it.

## What it creates

| Resource | Details |
|---|---|
| Resource group | `portfolio-rg` in **Sweden Central** |
| Virtual network + subnet | `10.20.0.0/16`, `10.20.1.0/24` |
| Network security group | ports 80/443 open; SSH (22) and the Kubernetes API (6443) only from `admin_ip_cidr`; everything else denied |
| Static public IP | with a free DNS name: `pauls-portfolio.swedencentral.cloudapp.azure.com` |
| VM | `Standard_B2ps_v2` (2 ARM vCPUs, 8 GiB), Ubuntu 24.04 LTS arm64, 32 GB Standard SSD, SSH key login only |
| Auto-shutdown | every night at 23:00, so a forgotten VM can't use up the credit |

**Why Sweden Central:** the Azure for Students subscription may only deploy to five regions (Germany West Central, Belgium Central, Norway East, Sweden Central, France Central), and of those only Sweden Central offers the ARM B-series to this subscription.

**Why ARM:** about 20% cheaper than the x86 equivalent; CI builds every image for both architectures.

**Why 8 GiB:** the whole cluster needs about 2.3 GiB; the headroom keeps demos safe and leaves room for more services. The 4 GiB variant (`vm_size = "Standard_B2pls_v2"`) is cheaper but tight.

## State

Terraform's state is stored in Azure Storage (`tfstatepaulsbaby`, container `tfstate`), created once by [`infra/scripts/bootstrap-tfstate.sh`](../../scripts/bootstrap-tfstate.sh). It survives a lost laptop, is locked during runs and versioned, so a bad run can be rolled back.

## One-time setup

```bash
az login --tenant <tenant-id>                       # browser login with MFA
az provider register --namespace Microsoft.Compute --wait
az provider register --namespace Microsoft.Network --wait
az provider register --namespace Microsoft.DevTestLab --wait
bash infra/scripts/bootstrap-tfstate.sh             # state storage
ssh-keygen -t ed25519 -f ~/.ssh/portfolio_azure     # key for the VM

cd infra/terraform/azure
cp terraform.tfvars.example terraform.tfvars        # fill in subscription_id and admin_ip_cidr
terraform init
```

`terraform.tfvars` is not committed. Optional settings there:

```hcl
vm_size                = "Standard_B2pls_v2"    # 4 GiB instead of 8, cheaper
auto_shutdown_timezone = "India Standard Time"  # while travelling
```

## Use

From the repo root:

```bash
make plan      # what would change (free)
make infra     # create or update
make down      # stop and deallocate the VM (data kept, no compute cost)
make up        # start it again
make destroy   # remove everything (the state storage stays)
```

**New IP address** (another network or country): update `admin_ip_cidr` in `terraform.tfvars` (`curl -s https://ifconfig.me`) and run `make infra`. Only the firewall rule changes.

## Cost

Pay-as-you-go price of the VM in Sweden Central: about **$0.069 per hour**. Disk and public IP cost about $5 per month, also while the VM is stopped.

| Running pattern | Per month |
|---|---|
| Always on | ≈ $55 |
| Demo-only, e.g. 80 hours | ≈ $10 |
| Deallocated | ≈ $5 |

The student credit has no card behind it: when it runs out, resources stop; nothing is billed.

The SSH and Kubernetes API rule accepts a CIDR range: on connections whose address changes often, the provider's `/24` range (e.g. `137.59.87.0/24`) avoids updating the rule every day; SSH still requires the key.
