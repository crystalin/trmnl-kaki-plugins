# TRMNL Kaki Dashboard Service

Node.js API that fetches Google Calendar events and Home Assistant sensor status for TRMNL.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create Google Cloud Project:**
   - Go to https://console.cloud.google.com
   - Create new project
   - Enable Google Calendar API
   - Create OAuth 2.0 credentials (Web application)
   - Add authorized redirect URI: `http://localhost:3000/oauth/callback`
   - Copy Client ID and Client Secret

3. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

4. **(Optional) Setup Home Assistant integration:**
   - Log in to your Home Assistant instance
   - Go to your user profile (`/profile`)
   - Scroll down and click "Create Token"
   - Copy the token and add to `.env`:
     ```
     HA_URL=https://ha.kaki.dev
     HA_ACCESS_TOKEN=your-long-lived-access-token
     HA_SENSORS=binary_sensor.door1,binary_sensor.door2
     ```
   - Replace sensor entity IDs with your actual sensors

5. **Get Google Calendar refresh token:**
   ```bash
   npm start
   # Visit http://localhost:3000/oauth/start
   # Authorize and copy the refresh_token to .env
   ```

6. **Test the endpoint:**
   ```bash
   curl http://localhost:3000/calendar
   ```

   The response includes calendar events and Home Assistant sensor data:
   ```json
   {
     "events": [...],
     "home_assistant": {
       "enabled": true,
       "sensors": [
         {"entity_id": "binary_sensor.door", "state": "on", "friendly_name": "Front Door"}
       ]
     }
   }
   ```

## Endpoints

- `GET /health` - Health check (no auth required)
- `GET /calendar` - Returns calendar events and sensor status (requires API key)
- `GET /oauth/start` - Start OAuth flow (no auth required)
- `GET /oauth/callback` - OAuth callback (no auth required)

## API Authentication

The `/calendar` endpoint requires a Bearer token:

```bash
# Without API key (401 Unauthorized)
curl http://localhost:3001/calendar

# With API key
curl -H "Authorization: Bearer s1klggafJvbHHUZd3MLJA2AysUY0Mo6WpfwR6MgjzdA=" \
     http://localhost:3001/calendar
```

Generate a secure API key:
```bash
openssl rand -base64 32
```

## Docker Build

```bash
docker build -t trmnl-kaki-dashboard:latest .
```

## Local Testing with Docker Compose

```bash
# Make sure .env is configured
docker-compose up
# Visit http://localhost:3000/health
```

## Deploy to Nomad

### 1. Build and push image:

```bash
# Build
docker build -t your-registry/trmnl-kaki-dashboard:latest .

# Push to registry
docker push your-registry/trmnl-kaki-dashboard:latest
```

### 2. Store secrets in Consul KV:

```bash
# Generate secure API key
API_KEY=$(openssl rand -base64 32)

# Google Calendar secrets
consul kv put trmnl-kaki-dashboard/google_client_id "your-client-id"
consul kv put trmnl-kaki-dashboard/google_client_secret "your-client-secret"
consul kv put trmnl-kaki-dashboard/google_redirect_uri "https://dashboard.yourdomain.com/oauth/callback"
consul kv put trmnl-kaki-dashboard/google_refresh_token "your-refresh-token"
consul kv put trmnl-kaki-dashboard/api_key "$API_KEY"

# Home Assistant secrets (optional)
consul kv put trmnl-kaki-dashboard/ha_url "https://ha.kaki.dev"
consul kv put trmnl-kaki-dashboard/ha_access_token "your-ha-token"
consul kv put trmnl-kaki-dashboard/ha_sensors "binary_sensor.door1,binary_sensor.door2"

# Save API key for TRMNL configuration
echo "TRMNL API Key: $API_KEY"
```

### 3. Update `trmnl-kaki-dashboard.nomad.hcl`:

- Edit `datacenters` (line 2)
- Update `image` name (line 35)
- Update Traefik host in tags (line 19)

### 4. Deploy:

```bash
nomad job run trmnl-kaki-dashboard.nomad.hcl

# Check status
nomad job status trmnl-kaki-dashboard
nomad alloc logs -f <alloc-id>
```

### 5. Get OAuth refresh token:

```bash
# Visit https://dashboard.yourdomain.com/oauth/start
# After authorization, copy the refresh_token and update Consul:
consul kv put trmnl-kaki-dashboard/google_refresh_token "your-new-refresh-token"

# Restart the job
nomad job restart trmnl-kaki-dashboard
```

## Alternative Deployments

- **Railway:** `railway up`
- **Render:** Connect GitHub repo
- **Vercel:** `vercel --prod`

## TRMNL Integration

1. Deploy this service to public URL
2. In TRMNL, create a Private Plugin
3. Set strategy to "Polling"
4. Set polling URL to: `https://dashboard.yourdomain.com/calendar`
5. Add polling header:
   ```
   Authorization: Bearer YOUR_API_KEY_HERE
   ```
6. Paste contents of `trmnl-template.liquid` into markup editor

## Features

### Calendar Display
- Shows upcoming events for 6 months
- French localization (day/month names)
- All-day and timed events support
- Multi-day event spanning
- Today marker (★) and +N day indicators

### Home Assistant Sensors
- Displays 🚪 icon for each open door/gate
- Shows ⚠️ if Home Assistant is unreachable
- Automatically hidden when all sensors are closed
- Gracefully degrades if HA not configured
