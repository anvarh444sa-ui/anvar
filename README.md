# HUMO INC — Fast Food

Responsive fast-food ordering website with three separate workspaces.

## Three panels
- **Customer panel:** browse products, search/filter menu, cart, checkout and receive an order code.
- **Admin panel:** protected sign-in, manage products and images, view orders and assign a courier by Firebase UID.
- **Courier panel:** protected sign-in, view assigned orders and update delivery status.

## Stack
- React + Vite
- Firebase Authentication, Firestore and Storage

## Run locally
```bash
npm install
cp .env.example .env
npm run dev
```

## Firebase setup
1. Create a Firebase project and register a Web App.
2. Enable Email/Password in Authentication.
3. Create Firestore Database and Storage.
4. Copy the values from Firebase Web App config into `.env` using the keys in `.env.example`.
5. Publish `firestore.rules` in Firestore Rules and `storage.rules` in Storage Rules.
6. Create an admin user in Firebase Authentication. In Firestore create `admins/{ADMIN_UID}` with `role: "admin"`.
7. Create a courier user in Firebase Authentication. In Firestore create `couriers/{COURIER_UID}` with `active: true`.
8. In Admin panel, assign each order to the courier's exact Firebase UID.

## Important
- Firebase configuration is required before login, image uploads or real order submission will work.
- Customer orders are stored in Firestore. Courier status values are `assigned`, `picked_up`, `on_the_way`, and `delivered`.
- This starter does not yet include a payment gateway or Telegram notification. Add those through a trusted server/Cloud Functions endpoint; never expose secret keys in frontend code.
- Customer panel is the public storefront; Admin and Courier are separate protected panels.
