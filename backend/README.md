# OpenBiz API

The backend foundation for OpenBiz Automations. It currently provides a small, versioned Express API and a health-check endpoint.

## Requirements

- Node.js 20 or newer
- npm

## Setup

From this directory:

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Start the development server: `npm run dev`
4. Open `http://localhost:4000/api/v1/health`

Expected response:

```json
{
  "status": "ok",
  "service": "openbiz-automations-api",
  "version": "0.1.0",
  "timestamp": "..."
}
```

## Commands

- `npm run dev` — start with Node's watch mode
- `npm start` — start the API
- `npm test` — run the built-in Node test suite

## Security baseline

- Helmet adds common HTTP security headers.
- CORS is restricted to the origins listed in `CORS_ORIGINS`.
- API requests are rate-limited.
- JSON request bodies are limited to 100 KB.
- Environment files and secrets are excluded from Git.

## Current scope and next steps

This is a backend foundation, not a deployed automation engine. It does not yet connect to Google Sheets, send WhatsApp messages, authenticate users, or persist workflow records. The dashboard still stores its workflow records in the browser's local storage.

The next implementation phase is Google OAuth and Google Sheets access using server-side credentials. Never put API keys, OAuth client secrets, refresh tokens, or service-account private keys in frontend JavaScript or commit them to Git.
