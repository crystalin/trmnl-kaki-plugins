# TRMNL Long Calendar Service

Simple Node.js API that fetches 6 months of Google Calendar events for TRMNL.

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

4. **Get refresh token:**
   ```bash
   npm start
   # Visit http://localhost:3000/oauth/start
   # Authorize and copy the refresh_token to .env
   ```

5. **Test the endpoint:**
   ```bash
   curl http://localhost:3000/calendar
   ```

## Endpoints

- `GET /health` - Health check (no auth required)
- `GET /calendar` - Returns 6 months of calendar events (requires API key)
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
docker build -t trmnl-calendar:latest .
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
docker build -t your-registry/trmnl-calendar:latest .

# Push to registry
docker push your-registry/trmnl-calendar:latest
```

### 2. Store secrets in Consul KV:

```bash
# Generate secure API key
API_KEY=$(openssl rand -base64 32)

consul kv put trmnl-calendar/google_client_id "your-client-id"
consul kv put trmnl-calendar/google_client_secret "your-client-secret"
consul kv put trmnl-calendar/google_redirect_uri "https://calendar.yourdomain.com/oauth/callback"
consul kv put trmnl-calendar/google_refresh_token "your-refresh-token"
consul kv put trmnl-calendar/api_key "$API_KEY"

# Save API key for TRMNL configuration
echo "TRMNL API Key: $API_KEY"
```

### 3. Update `trmnl-calendar.nomad.hcl`:

- Edit `datacenters` (line 2)
- Update `image` name (line 35)
- Update Traefik host in tags (line 19)

### 4. Deploy:

```bash
nomad job run trmnl-calendar.nomad.hcl

# Check status
nomad job status trmnl-calendar
nomad alloc logs -f <alloc-id>
```

### 5. Get OAuth refresh token:

```bash
# Visit https://calendar.yourdomain.com/oauth/start
# After authorization, copy the refresh_token and update Consul:
consul kv put trmnl-calendar/google_refresh_token "your-new-refresh-token"

# Restart the job
nomad job restart trmnl-calendar
```

## Alternative Deployments

- **Railway:** `railway up`
- **Render:** Connect GitHub repo
- **Vercel:** `vercel --prod`

## TRMNL Integration

1. Deploy this service to public URL
2. In TRMNL, create a Private Plugin
3. Set strategy to "Polling"
4. Set polling URL to: `https://calendar.yourdomain.com/calendar`
5. Add polling header:
   ```
   Authorization: Bearer YOUR_API_KEY_HERE
   ```
6. Paste contents of `trmnl-template.liquid` into markup editor
