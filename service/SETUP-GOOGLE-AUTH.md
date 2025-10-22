# Google Calendar OAuth Setup

## Step 1: Create Google Cloud Project

1. Go to https://console.cloud.google.com
2. Click "Select a project" → "New Project"
3. Name it: `TRMNL Calendar`
4. Click "Create"

## Step 2: Enable Calendar API

1. In the project, go to **APIs & Services** → **Library**
2. Search for "Google Calendar API"
3. Click it and press **Enable**

## Step 3: Create OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**
2. Select **External** → Click **Create**
3. Fill in:
   - App name: `TRMNL Long Calendar`
   - User support email: your email
   - Developer contact: your email
4. Click **Save and Continue**
5. On "Scopes" page: Click **Add or Remove Scopes**
   - Search for: `calendar.readonly`
   - Check: `https://www.googleapis.com/auth/calendar.readonly`
   - Click **Update** → **Save and Continue**
6. On "Test users" page:
   - Click **Add Users**
   - Add your Google email
   - Click **Save and Continue**
7. Click **Back to Dashboard**

## Step 4: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Application type: **Web application**
4. Name: `TRMNL Calendar Service`
5. **Authorized redirect URIs** → Click **Add URI**:
   - For local testing: `http://localhost:3000/oauth/callback`
   - For production: `https://calendar.yourdomain.com/oauth/callback`
6. Click **Create**
7. **COPY** the Client ID and Client Secret

## Step 5: Configure .env

```bash
cd service
cp .env.example .env
nano .env  # or use your editor
```

Update with your actual values:
```env
PORT=3000
GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123def456
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth/callback
GOOGLE_REFRESH_TOKEN=  # Leave empty for now
CALENDAR_ID=primary
```

## Step 6: Get Refresh Token

```bash
npm start
```

1. Visit http://localhost:3000/oauth/start
2. Sign in with the Google account you added as test user
3. Grant calendar access
4. Copy the `refresh_token` from the response
5. Paste it in `.env` as `GOOGLE_REFRESH_TOKEN`
6. Restart the server: `npm start`

## Step 7: Test

```bash
curl http://localhost:3000/calendar
```

You should see JSON with your calendar events!

## Troubleshooting

**Error: "Access blocked: Authorization Error"**
- Make sure you added your email as a test user in OAuth consent screen

**Error: "redirect_uri_mismatch"**
- The redirect URI in .env must EXACTLY match one in Google Console
- Include http:// or https://

**Error: "invalid_client"**
- Double-check Client ID and Secret are copied correctly
- No extra spaces or quotes

**No events returned:**
- Check CALENDAR_ID (use "primary" for main calendar)
- Verify calendar has events in the next 6 months
