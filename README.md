# Crispy House — Fast Food

KFC-inspired red-and-white fast-food ordering website. This is an original design and is not affiliated with KFC.

## Stack
- React + Vite
- Firebase Authentication, Firestore and Storage
- Telegram order notifications through a server-side endpoint
- Stripe Checkout (to be connected through a secure server endpoint)

## Run locally
```bash
npm install
cp .env.example .env
npm run dev
```

## Firebase setup
1. Create a Firebase project.
2. Enable Email/Password Authentication, Firestore and Storage.
3. Copy the web app configuration into `.env`.
4. Never put Firebase Admin credentials, Telegram bot tokens or Stripe secret keys in frontend code.

## Planned modules
- Customer menu, category filters and cart
- Checkout and order history/status tracking
- Admin sign-in and protected dashboard
- Product CRUD and image uploads
- Telegram notifications from a trusted server endpoint
- Online payment via Stripe Checkout

## Current stage
Initial responsive storefront UI and Firebase client setup. Live orders, admin permissions, Telegram and payment integrations require project credentials and secure server configuration.
