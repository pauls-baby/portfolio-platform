variable "subscription_id" {
  description = "Azure subscription to deploy into (az account show --query id -o tsv)"
  type        = string
}

variable "admin_ip_cidr" {
  description = "Your public IP as CIDR, e.g. 203.0.113.7/32. Only this address may use SSH and the Kubernetes API."
  type        = string

  validation {
    condition     = can(cidrhost(var.admin_ip_cidr, 0))
    error_message = "Must be a CIDR like 203.0.113.7/32."
  }
}

variable "location" {
  description = "Azure region. Sweden Central: allowed for the student subscription and offers the ARM B-series."
  type        = string
  default     = "swedencentral"
}

variable "prefix" {
  description = "Name prefix for all resources"
  type        = string
  default     = "portfolio"
}

variable "vm_size" {
  description = "Standard_B2ps_v2: 2 ARM vCPUs, 4 GiB RAM. Standard_B4ps_v2 doubles both (and the price)."
  type        = string
  default     = "Standard_B2ps_v2"
}

variable "admin_username" {
  description = "Login user on the VM"
  type        = string
  default     = "azureuser"
}

variable "ssh_public_key_path" {
  description = "Public half of the SSH key used to log in"
  type        = string
  default     = "~/.ssh/portfolio_azure.pub"
}

variable "dns_label" {
  description = "Gives the VM the free name <label>.<region>.cloudapp.azure.com (must be unique in the region)"
  type        = string
  default     = "pauls-portfolio"
}

variable "os_disk_size_gb" {
  description = "System disk size (Standard SSD)"
  type        = number
  default     = 32
}

variable "auto_shutdown_time" {
  description = "Daily automatic shutdown (HHMM) so a forgotten VM can't use up the credit"
  type        = string
  default     = "2300"
}

variable "auto_shutdown_timezone" {
  description = "Windows time zone name for the shutdown schedule"
  type        = string
  default     = "W. Europe Standard Time"
}
