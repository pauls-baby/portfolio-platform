# Ansible: from fresh VM to k3s

Turns the Ubuntu VM created by [Terraform](../terraform/azure/README.md) into a hardened single-node k3s cluster and saves its kubeconfig on the laptop.

## Roles

| Role | What it does |
|---|---|
| `base` | Upgrades packages and installs security updates daily; SSH: keys only, no root login, at most 3 attempts; fail2ban bans IPs for an hour after 5 failed logins; journal capped at 200 MB; kernel forwarding settings for Kubernetes networking |
| `k3s` | Installs a pinned k3s version (the same as the local k3d cluster), adds the public DNS name to the API certificate, waits for the node to be Ready and saves the kubeconfig to `kubeconfig/portfolio-azure.yaml`, pointing at the public name |

Every task describes a desired state, so the playbook can run any number of times: a second run changes nothing that is already in place. k3s is only reinstalled when the pinned version changes.

## Run

From the repo root, `make cluster` does all of it. By hand, from `infra/ansible`:

```bash
bash make-inventory.sh                # inventory/hosts.ini from the Terraform outputs
ansible-playbook playbooks/site.yml
KUBECONFIG=kubeconfig/portfolio-azure.yaml kubectl get nodes
```

The inventory and the kubeconfig are generated and not committed (the kubeconfig is an admin credential).

## Test without a VM

The `base` role is tested against a throwaway Ubuntu 24.04 container:

```bash
ansible-galaxy collection install -r requirements.yml   # community.docker, for the container connection
docker run -d --name ansible-test ubuntu:24.04 sleep infinity
ansible-playbook -i tests/docker-inventory.ini tests/base-in-docker.yml
docker rm -f ansible-test
```

The test finishes by checking that SSH accepts the hardened configuration (`sshd -t`), so a mistake can't lock you out of the VM. Services and kernel settings are skipped in the container (no systemd); the `k3s` role needs a real machine.

Linting: `ansible-lint playbooks/site.yml` passes the `production` profile.
