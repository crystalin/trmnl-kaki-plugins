job "trmnl-kaki-dashboard" {
  datacenters = ["dc1"]
  type        = "service"
  namespace   = "default"

  group "dashboard-service" {
    count = 1

    network {
      port "http" {
        to = 3000
      }
    }

    service {
      name = "trmnl-kaki-dashboard"
      port = "http"
      provider = "nomad"

      tags = [
        "traefik.enable=true",
        "traefik.http.routers.${NOMAD_JOB_NAME}.rule=Host(`trmnl-kaki-dashboard.your-domain`)",
        "traefik.http.routers.${NOMAD_JOB_NAME}.entryPoints=web,web-secure",
        "traefik.http.routers.${NOMAD_JOB_NAME}.tls=true",
        "traefik.http.routers.${NOMAD_JOB_NAME}.tls.certresolver=googledomains",
        "traefik.http.routers.${NOMAD_JOB_NAME}.tls.domains[0].main=trmnl-kaki-dashboard.your-domain"
      ]

      check {
        type     = "http"
        path     = "/health"
        interval = "10s"
        timeout  = "2s"
      }
    }

    task "api" {
      driver = "docker"

      config {
        image = "asapede/trmnl-kaki-dashboard:latest"
        force_pull = true
        ports = ["http"]
      }

      env {
        PORT = "${NOMAD_PORT_http}"
        CALENDAR_ID = "primary"
      }

      template {
        data = <<EOF
{{- with nomadVar "nomad/jobs/trmnl-kaki-dashboard" }}
GOOGLE_CLIENT_ID={{ .google_client_id }}
GOOGLE_CLIENT_SECRET={{ .google_client_secret }}
GOOGLE_REDIRECT_URI={{ .google_redirect_uri }}
GOOGLE_REFRESH_TOKEN={{ .google_refresh_token }}
API_KEY={{ .api_key }}
HA_URL={{ .ha_url }}
HA_ACCESS_TOKEN={{ .ha_access_token }}
HA_SENSORS={{ .ha_sensors }}
{{- end}}
EOF

        destination = "${NOMAD_SECRETS_DIR}/env.txt"
        env         = true
      }

      resources {
        cpu    = 100
        memory = 128
      }
    }
  }
}
