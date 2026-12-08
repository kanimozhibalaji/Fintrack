# FinTrack Mobile (Expo starter)

1. Install Node.js LTS and Expo Go on your phone.
2. Copy `.env.example` to `.env` and replace the IP with your development computer LAN IP. Keep phone and computer on the same Wi-Fi. Android emulator may use `http://10.0.2.2:5000/api`.
3. Start the backend from `../server` after configuring its `.env`. Ensure CORS allows your development app.
4. Run `npm install`, then `npx expo start`.

This initial mobile client includes sign-in, token persistence, profile fetch, recent transaction list and logout. It is an integration scaffold; the remaining web modules (budgets, analytics, recurring, settings) need native screens before the mobile app can be considered feature-parity.
