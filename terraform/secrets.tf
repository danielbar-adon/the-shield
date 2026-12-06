resource "aws_secretsmanager_secret" "app_secrets" {
  name                    = "${lower(var.project_name)}-production-secrets"
  description             = "Production secrets for The Shield microservices and databases"
  recovery_window_in_days = 0
}

resource "aws_secretsmanager_secret_version" "app_secrets_value" {
  secret_id = aws_secretsmanager_secret.app_secrets.id

  secret_string = jsonencode({
    POSTGRES_PASSWORD          = var.postgres_password
    DATABASE_URL               = var.database_url
    JWT_SECRET                 = var.jwt_secret
    GF_SECURITY_ADMIN_PASSWORD = var.grafana_password
  })
}
