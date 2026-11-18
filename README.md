# ShopEase

ShopEase is a Next.js App Router storefront with a PostgreSQL catalog and
database-backed account authentication, alongside demo browser flows for cart,
checkout, orders, and admin operations.

## Local PostgreSQL setup

PostgreSQL 17 is installed and running on this development machine. Create a
database and a dedicated application user using pgAdmin or `psql` as a
PostgreSQL administrator:

```sql
CREATE USER shopease_app WITH PASSWORD 'choose-a-local-password';
CREATE DATABASE shopease OWNER shopease_app;
```

Create or update the root `.env.local` (it is ignored by Git) with the
connection string for that user:

```env
DATABASE_URL="postgresql://shopease_app:YOUR_URL_ENCODED_PASSWORD@localhost:5432/shopease?schema=public"
```

Replace the placeholder password; URL-encode special characters in it. The
committed `.env.example` documents the variable without containing credentials.
Never add database URLs or passwords to `NEXT_PUBLIC_*` variables.

If PostgreSQL is not installed on another machine, install PostgreSQL 17 (or a
compatible supported release), start its service, and create the database/user
above before continuing.

## Prisma workflow

```bash
npm install
npx prisma validate
npm run db:migrate -- --name init
npm run db:seed
```

The seed is safe to run again: it upserts the sample categories and catalog
products from the existing ShopEase storefront. Prisma Client is generated
during dependency installation and can also be regenerated with
`npm run db:generate`.

The schema stores product and order amounts as INR values, snapshots order
items and delivery addresses, and stores only an optional password hash.
Signup, login, profile editing, and saved addresses use the database-backed
account APIs. Cart, checkout/order history, admin dashboard, and notification
flows remain demo/browser-backed. No payment provider is integrated and
payment records must not contain card or UPI credentials.

## Run the application

```bash
npm run dev
npm run lint
npm run build
```

Open [http://localhost:3000](http://localhost:3000) to use the storefront.

## Backend API

The Route Handlers use Prisma and Zod. Account pages require an authenticated
session; the storefront header and checkout use the current account when signed
in while retaining guest checkout.
Passwords are stored as scrypt hashes. Login and signup issue revocable,
seven-day, HTTP-only, same-site cookies; only a hash of each session token is
stored in PostgreSQL. Public signup always creates a customer account.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/products?q=&category=&brand=&minPrice=&maxPrice=&sort=&page=&pageSize=` | Search and filter active products |
| GET | `/api/products/[slug]` | Product detail |
| GET | `/api/categories` | Active category tree |
| POST | `/api/auth/signup` | Create account and session |
| POST | `/api/auth/login` | Verify credentials and create session |
| POST | `/api/auth/logout` | Revoke session |
| GET, PATCH | `/api/auth/me` | Read or update the current profile |
| GET, POST | `/api/addresses` | List or save the current user's addresses |
| DELETE | `/api/addresses/[addressId]` | Remove an owned address |
| GET, POST | `/api/cart` | Read cart or add an item |
| PATCH, DELETE | `/api/cart/items/[itemId]` | Change quantity or remove item |
| GET, POST | `/api/wishlist` | Read wishlist or add an item |
| DELETE | `/api/wishlist/items/[productSlug]` | Remove wishlist item |
| GET, POST | `/api/orders` | Read history or place an order |
| GET | `/api/orders/[reference]` | Read an owned order |
| GET, POST | `/api/admin/products` | List or create products |
| GET, PATCH, DELETE | `/api/admin/products/[id]` | Read, update, or deactivate product |
| PATCH | `/api/admin/products/[id]/inventory` | Update stock |
| GET | `/api/admin/orders` | List/filter orders |
| GET, PATCH | `/api/admin/orders/[reference]` | Read or transition an order |

Private endpoints require the API session cookie. Admin endpoints require the
database role `ADMIN`; after registering the intended admin user, grant the role
from a trusted PostgreSQL administrator connection:

```sql
UPDATE "User" SET "role" = 'ADMIN' WHERE "email" = 'admin@example.com';
```

Order totals and stock are calculated on the server. UPI/card choices only
create pending payment records; no payment credentials are collected and no
payment provider is connected. Apply committed schema migrations with
`npx prisma migrate deploy` when the application database role cannot create a
shadow database. Cart, checkout/order history, and admin dashboard UI remain
localStorage-backed until they are explicitly connected to these endpoints.
