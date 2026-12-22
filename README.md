# HUMO INC — Fast Food

React + Vite fast-food storefront with three panels powered by Supabase.

## Panels
- Customer: menu, cart and checkout. Order totals are calculated securely in a Postgres RPC using current product prices.
- Admin: sign in, add/delete products and images, view orders, assign couriers.
- Courier: sign in, view assigned orders and update delivery status.

## Local setup
```bash
npm install
cp .env.example .env
npm run dev
```
Add your Supabase Project URL and anon/publishable key to `.env`.

## Supabase setup
1. Create a Supabase project.
2. Open SQL Editor and run all of `supabase/schema.sql`.
3. In Authentication, create the admin and courier users (email/password).
4. Copy each user's UUID from Authentication -> Users.
5. In SQL Editor, set their roles:
```sql
insert into public.profiles (id, role, active)
values ('ADMIN_AUTH_USER_UUID', 'admin', true);
insert into public.profiles (id, role, active)
values ('COURIER_AUTH_USER_UUID', 'courier', true);
```
6. Add products from the Admin panel. The SQL creates the public `products` Storage bucket and its policies.
7. Add the Supabase URL and anon/publishable key to hosting environment variables and redeploy.

## Security
- Never expose Supabase service_role/secret keys in browser code.
- Public customers can submit orders through the `submit_order` RPC; it calculates prices from the database.
- Admin/courier access is controlled by `profiles.role` and row-level security.
- Courier status changes go through the `courier_update_order_status` RPC.
