# HUMO INC — Fast Food

A KFC-inspired red-and-white fast-food ordering website. HUMO INC is an independent brand and is not affiliated with KFC.

## Stack
- React + Vite
- Firebase Authentication, Firestore and Storage
- Telegram order notifications through a server-side endpoint
- Online payments through a secure payment provider integration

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
4. Never put Firebase Admin credentials, Telegram bot tokens or payment secret keys in frontend code.

## Planned modules
- Customer menu, category filters and cart
- Checkout and order history/status tracking
- Admin sign-in and protected dashboard
- Product management and image uploads
- Telegram notifications from a trusted server endpoint
- Secure online payment integration

## Current stage
Responsive storefront UI and Firebase client setup. Live orders, admin permissions, Telegram and payment integrations still require configuration and secure server-side implementation.
