# TRMNL Kaki Plugins

Self-hosted TRMNL plugins for custom integrations with your e-ink display.

## Plugins

### Kaki Dashboard

Unified dashboard combining Google Calendar events and Home Assistant sensor status for TRMNL displays.

**Features:**
- 6-month Google Calendar view with timezone support
- Home Assistant sensor integration (door/gate status)
- Notification bar showing open doors/gates
- Supports all-day and timed events
- Secure API key authentication
- OAuth 2.0 Google Calendar integration
- Docker/Nomad deployment ready
- Backward compatible (works without Home Assistant)

**Quick Start:**

```bash
cd service
npm install
cp .env.example .env
# Configure .env with your credentials
npm start
```

**Documentation:** See [service/README.md](service/README.md) for detailed setup instructions.

## Requirements

- Node.js 18+
- Google Cloud Project with Calendar API enabled
- TRMNL device with Private Plugin capability

## Deployment Options

- **Docker:** `docker build -t trmnl-kaki-dashboard service/`
- **Docker Compose:** `cd service && docker-compose up`
- **Nomad:** Use provided `service/trmnl-kaki-dashboard.nomad.hcl`
- **Cloud Platforms:** Railway, Render, Vercel

## TRMNL Configuration

1. Deploy service to accessible URL
2. Create Private Plugin in TRMNL dashboard
3. Set strategy to "Polling"
4. Add polling URL: `https://your-domain.com/calendar`
5. Add auth header: `Authorization: Bearer YOUR_API_KEY`
6. Use `service/trmnl-template.liquid` for markup

## Home Assistant Integration (Optional)

To display sensor status (doors/gates):

1. Create a Long-Lived Access Token in Home Assistant (`/profile`)
2. Add to `.env`:
   ```
   HA_URL=https://ha.kaki.dev
   HA_ACCESS_TOKEN=your-token
   HA_SENSORS=binary_sensor.door1,binary_sensor.door2
   ```
3. Restart service - sensors will appear as 🚪 icons when open

## Security

- API key authentication for calendar endpoint
- OAuth 2.0 refresh tokens stored securely
- Home Assistant Bearer token authentication
- Health endpoint publicly accessible for monitoring
- Detailed request logging with masked credentials

## License

Open source - shared for transparency in TRMNL third-party integrations.

## Resources

- [TRMNL Official Plugins](https://github.com/usetrmnl/plugins)
- [TRMNL Integrations](https://usetrmnl.com/integrations)
- [TRMNL Recipes](https://usetrmnl.com/recipes)
