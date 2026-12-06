variable "project_name" {
  type    = string
  default = "DBA-The-Shield-Project"
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "postgres_password" {
  type      = string
  sensitive = true
}

variable "database_url" {
  type      = string
  sensitive = true
}

variable "jwt_secret" {
  type      = string
  sensitive = true
}

variable "grafana_password" {
  type      = string
  sensitive = true
}
