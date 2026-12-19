# Shared Ahara public PKCE web client (published by ahara-auth).
# Per-app access is enforced in the API Lambda against the `ahara_apps` claim
# (the shared route also accepts the M2M publisher client).
data "aws_ssm_parameter" "web_client_id" {
  name = "/ahara-auth/web-client-id"
}
