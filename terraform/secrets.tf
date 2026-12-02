resource "aws_secretsmanager_secret" "app_secrets" {
  name                    = "${lower(var.project_name)}-production-secrets"
  description             = "Production secrets for The Shield microservices and databases"
  recovery_window_in_days = 0
}

resource "aws_secretsmanager_secret_version" "app_secrets_value" {
  secret_id = aws_secretsmanager_secret.app_secrets.id

  secret_string = jsonencode({
    POSTGRES_PASSWORD          = "mysecretpassword"
    DATABASE_URL               = "postgres://postgres:mysecretpassword@postgres-db:5432/the_shield_db"
    JWT_SECRET                 = "supersecretjwtkeythatnobodycanfaking123!"
    GF_SECURITY_ADMIN_PASSWORD = "my_ultra_secure_grafana_password_2026"
  })
}
