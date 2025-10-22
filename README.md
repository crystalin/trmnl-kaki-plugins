# TRMNL Kaki Plugins

Self-hosted TRMNL plugins for custom integrations with your e-ink display.

## Plugins

### Long Calendar

6-month Google Calendar view plugin for TRMNL displays.

**Features:**
- Fetches events up to 6 months ahead
- Supports all-day and timed events
- Secure API key authentication
- OAuth 2.0 Google Calendar integration
- Docker/Nomad deployment ready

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

- **Docker:** `docker build -t trmnl-calendar service/`
- **Docker Compose:** `cd service && docker-compose up`
- **Nomad:** Use provided `service/trmnl-calendar.nomad.hcl`
- **Cloud Platforms:** Railway, Render, Vercel

## TRMNL Configuration

1. Deploy service to accessible URL
2. Create Private Plugin in TRMNL dashboard
3. Set strategy to "Polling"
4. Add polling URL: `https://your-domain.com/calendar`
5. Add auth header: `Authorization: Bearer YOUR_API_KEY`
6. Use `service/trmnl-template.liquid` for markup

## Security

- API key authentication for calendar endpoint
- OAuth 2.0 refresh tokens stored securely
- Health endpoint publicly accessible for monitoring
- Detailed request logging with masked credentials

## License

Open source - shared for transparency in TRMNL third-party integrations.

## Resources

- [TRMNL Official Plugins](https://github.com/usetrmnl/plugins)
- [TRMNL Integrations](https://usetrmnl.com/integrations)
- [TRMNL Recipes](https://usetrmnl.com/recipes)
