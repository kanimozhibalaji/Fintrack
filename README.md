# FinTrack — Personal Finance Tracker

FinTrack is a React + Vite web client backed by Express and PostgreSQL, with an Expo/React Native starter in `mobile/`.

## Requirements
- Node.js LTS (use the same supported LTS release for web, server and Expo)
- PostgreSQL

## Database setup
1. Create a PostgreSQL database named `fintrack_db`.
2. Open `server/database.sql` in pgAdmin Query Tool and execute it.
3. Copy `server/.env.example` to `server/.env`, then fill in your local PostgreSQL credentials and a long random JWT secret. Never commit `.env`.

## Run web app
```bash
npm install
cp .env.example .env
npm run dev
```
Windows PowerShell: `Copy-Item .env.example .env`. Set `VITE_API_URL` if your API is not at `http://localhost:5000/api`.

## Run backend (second terminal)
```bash
cd server
npm install
npm run dev
```
Health check: `http://localhost:5000/api/health`.

## Run mobile starter
See `mobile/README.md`. Configure `EXPO_PUBLIC_API_URL` to your computer's LAN IP for a physical phone.

## Included in this package
- Existing web application and Redux persistence
- Protected web routes and auth session restoration
- Profile update API, change-password endpoint and profile form
- Header logout and notification dropdown backed by notification read APIs
- Dark-mode table/budget hover and light-only authentication pages
- PostgreSQL schema starter and Expo mobile sign-in/profile/transaction starter

## Important implementation notes
- This package is a consolidated development baseline, not a production certification. Run the app against your own PostgreSQL database and verify every existing page/controller against the schema before deploying. Existing subscription/upgrade flows are not connected to a payment provider; recurring payment automation and push notifications are not implemented. The mobile app currently covers sign-in, profile retrieval, recent transactions and logout only; it is not yet at web feature parity.
- The backend's notification endpoints list and mark notifications read. Notification generation (for example budget threshold or upcoming bill rules) must be added to the relevant business workflows.
- Change all exposed credentials. Use a unique JWT secret. Never upload `.env` or database credentials.
- For production, add rate limiting, Helmet, strict CORS allow-list, request validation, HTTPS, and preferably secure HttpOnly cookie-based sessions.


## FinTrack AI chatbot setup

1. From the `server` folder, install backend dependencies with `npm install`. The chatbot calls Gemini with Node's built-in `fetch`, so it does not need an additional AI SDK package.
2. Copy `server/.env.example` to `server/.env` (in PowerShell: `Copy-Item .env.example .env`) and fill in your local database and JWT values. The updated ZIP intentionally does not include your old `.env` secrets, so restore your own DB credentials and JWT secret locally.
3. Add your Gemini API key to `GEMINI_API_KEY` in `server/.env`. Never add it to the React app.
4. Run `server/ai-chat-migration.sql` once against your existing `fintrack_db` database. Do not re-run the full `database.sql` just for the chatbot.
5. Start the backend from `server` using `npm run dev`.
6. Start the React app from the project root using `npm run dev`.

### Financial data privacy

`GEMINI_SHARE_FINANCIAL_DATA` defaults to `false`. In this mode, the assistant can answer general questions but does not receive transaction or budget data. Google's Gemini API free tier states that submitted content may be used to improve Google products. Review the current terms before enabling financial context. If you decide to proceed, set `GEMINI_SHARE_FINANCIAL_DATA=true` in `server/.env` and restart the backend. Only the authenticated user's summary data is queried, and the API key remains server-side.

The chatbot stores per-user conversation history in PostgreSQL. Use the Clear chat button to delete that user's chatbot messages.
