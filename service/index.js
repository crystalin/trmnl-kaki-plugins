require('dotenv').config();
const express = require('express');
const { google } = require('googleapis');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

const HA_URL = process.env.HA_URL;
const HA_ACCESS_TOKEN = process.env.HA_ACCESS_TOKEN;
const HA_SENSORS = process.env.HA_SENSORS ? process.env.HA_SENSORS.split(',').map(s => s.trim()) : [];

app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const userAgent = req.headers['user-agent'] || 'unknown';

  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  console.log(`  Client: ${ip}`);
  console.log(`  User-Agent: ${userAgent}`);

  if (req.headers.authorization) {
    const authParts = req.headers.authorization.split(' ');
    if (authParts.length === 2) {
      const token = authParts[1];
      const maskedToken = token.length > 8
        ? `...${token.slice(-8)}`
        : '***';
      console.log(`  Auth: ${authParts[0]} ${maskedToken}`);
    }
  }

  const startTime = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(`  Response: ${res.statusCode} (${duration}ms)`);
  });

  next();
});

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN
});

const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

async function fetchHomeAssistantSensors() {
  if (!HA_URL || !HA_ACCESS_TOKEN || HA_SENSORS.length === 0) {
    return { enabled: false, sensors: [] };
  }

  try {
    const sensorPromises = HA_SENSORS.map(async (entityId) => {
      const response = await fetch(`${HA_URL}/api/states/${entityId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${HA_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        timeout: 5000
      });

      if (!response.ok) {
        console.error(`Failed to fetch sensor ${entityId}: ${response.status}`);
        return null;
      }

      const data = await response.json();
      return {
        entity_id: data.entity_id,
        state: data.state,
        friendly_name: data.attributes?.friendly_name || entityId,
        last_changed: data.last_changed
      };
    });

    const sensors = await Promise.all(sensorPromises);
    return {
      enabled: true,
      sensors: sensors.filter(s => s !== null)
    };
  } catch (error) {
    console.error('Error fetching Home Assistant sensors:', error.message);
    return { enabled: true, error: true, sensors: [] };
  }
}

const requireApiKey = (req, res, next) => {
  const apiKey = process.env.API_KEY;

  if (!apiKey) {
    return next();
  }

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Unauthorized: Missing Authorization header' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
    return res.status(401).json({ error: 'Unauthorized: Invalid Authorization header format. Use: Authorization: Bearer <token>' });
  }

  const token = parts[1];

  if (token !== apiKey) {
    return res.status(403).json({ error: 'Forbidden: Invalid API key' });
  }

  next();
};

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/calendar', requireApiKey, async (req, res) => {
  try {
    const now = new Date();
    const sixMonthsLater = new Date();
    sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);

    const [calendarResponse, sensorData] = await Promise.all([
      calendar.events.list({
        calendarId: process.env.CALENDAR_ID || 'primary',
        timeMin: now.toISOString(),
        timeMax: sixMonthsLater.toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
        maxResults: 2500
      }),
      fetchHomeAssistantSensors()
    ]);

    const events = calendarResponse.data.items.map(event => ({
      summary: event.summary || 'Busy',
      description: event.description || '',
      start: event.start.dateTime || event.start.date,
      end: event.end.dateTime || event.end.date,
      all_day: !event.start.dateTime,
      status: event.status,
      location: event.location || ''
    }));

    res.json({
      events,
      count: events.length,
      time_range: {
        from: now.toISOString(),
        to: sixMonthsLater.toISOString()
      },
      home_assistant: sensorData
    });
  } catch (error) {
    console.error('Error fetching calendar:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/oauth/start', (req, res) => {
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/calendar.readonly'],
    prompt: 'consent'
  });
  res.redirect(authUrl);
});

app.get('/oauth/callback', async (req, res) => {
  const { code } = req.query;
  try {
    const { tokens } = await oauth2Client.getToken(code);
    res.json({
      message: 'Copy this refresh_token to your .env file',
      refresh_token: tokens.refresh_token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] Server starting...`);
  console.log(`  Port: ${PORT}`);
  console.log(`  API Key: ${process.env.API_KEY ? `...${process.env.API_KEY.slice(-8)}` : 'NOT SET (public access)'}`);
  console.log(`  Calendar ID: ${process.env.CALENDAR_ID || 'primary'}`);
  console.log('');
  console.log(`Endpoints:`);
  console.log(`  Health: http://localhost:${PORT}/health`);
  console.log(`  Calendar: http://localhost:${PORT}/calendar (protected)`);
  console.log(`  OAuth: http://localhost:${PORT}/oauth/start`);
  console.log('');
  console.log('Ready to accept connections...');
});
