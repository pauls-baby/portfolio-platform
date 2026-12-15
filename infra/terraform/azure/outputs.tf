output "public_ip" {
  description = "Public IP address of the VM"
  value       = azurerm_public_ip.main.ip_address
}

output "fqdn" {
  description = "Free DNS name of the VM; becomes the HTTPS address of the API"
  value       = azurerm_public_ip.main.fqdn
}

output "ssh_command" {
  description = "How to log in"
  value       = "ssh -i ${trimsuffix(var.ssh_public_key_path, ".pub")} ${var.admin_username}@${azurerm_public_ip.main.fqdn}"
}
