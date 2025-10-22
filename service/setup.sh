#!/bin/bash
set -e

echo "🔧 TRMNL Calendar Service - OAuth Setup Helper"
echo ""

if [ ! -f .env ]; then
  echo "📝 Creating .env file from template..."
  cp .env.example .env
  echo "✅ Created .env"
  echo ""
fi

echo "📋 Setup Steps:"
echo ""
echo "1. Create Google Cloud Project:"
echo "   → https://console.cloud.google.com/projectcreate"
echo ""
echo "2. Enable Calendar API:"
echo "   → https://console.cloud.google.com/apis/library/calendar-json.googleapis.com"
echo ""
echo "3. Configure OAuth Consent Screen:"
echo "   → https://console.cloud.google.com/apis/credentials/consent"
echo "   - Select 'External'"
echo "   - Add scope: calendar.readonly"
echo "   - Add your email as test user"
echo ""
echo "4. Create OAuth Credentials:"
echo "   → https://console.cloud.google.com/apis/credentials/oauthclient"
echo "   - Type: Web application"
echo "   - Redirect URI: http://localhost:3000/oauth/callback"
echo ""

read -p "Have you created OAuth credentials? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo "❌ Please complete the setup above first"
  exit 1
fi

echo ""
read -p "Enter your Google Client ID: " CLIENT_ID
read -p "Enter your Google Client Secret: " CLIENT_SECRET

sed -i "s|GOOGLE_CLIENT_ID=.*|GOOGLE_CLIENT_ID=$CLIENT_ID|" .env
sed -i "s|GOOGLE_CLIENT_SECRET=.*|GOOGLE_CLIENT_SECRET=$CLIENT_SECRET|" .env

echo ""
echo "✅ Credentials saved to .env"
echo ""
echo "🚀 Starting server..."
npm start &
SERVER_PID=$!
sleep 3

echo ""
echo "🔐 Get your refresh token:"
echo "   → Open: http://localhost:3000/oauth/start"
echo ""
echo "   After authorization, copy the refresh_token and add it to .env"
echo "   Then restart the server with: npm start"
echo ""

wait $SERVER_PID
