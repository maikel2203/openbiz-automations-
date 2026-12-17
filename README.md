# OpenBiz Automations

**An open-source workspace for organizing and building business automations.**

OpenBiz is being developed to make practical automation more accessible to small businesses, freelancers, and independent entrepreneurs.

## Current features

- Responsive workflow dashboard
- Create, edit, activate, pause, and delete workflow records
- Search and filter workflows
- Import and export workflow data as JSON
- Browser-based persistence using local storage
- Initial Node.js/Express backend API foundation

## Project structure

```text
openbiz-automations/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── backend/
    ├── src/
    │   ├── app.js
    │   └── server.js
    ├── test/
    ├── package.json
    ├── .env.example
    └── README.md
```

## Run the dashboard

Open `index.html` in a browser, or serve the repository with a local static server.

## Run the backend

Requirements: Node.js 20+ and npm.

```bash
cd backend
npm install
```

Copy `.env.example` to `.env`, then run:

```bash
npm run dev
```

Health check: `http://localhost:4000/api/v1/health`

Run backend tests:

```bash
npm test
```

## API status

The backend currently exposes:

- `GET /api/v1/health` — service health check

Google Sheets, WhatsApp, AI services, user authentication, persistent server-side workflow storage, and workflow execution are planned but are not connected yet. The current dashboard saves workflow records in the browser's local storage.

## Security

Keep credentials in the backend environment only. Never commit `.env`, OAuth secrets, API keys, refresh tokens, or service-account private keys. Configure `CORS_ORIGINS` with the exact frontend origins before deployment.

## Contributing

Bug reports, feature suggestions, documentation improvements, and pull requests are welcome.

## License

MIT
