# PixelMart: Digital Product Marketplace

PixelMart is a multi-vendor marketplace for digital products. Independent creators publish templates, UI kits, source code, illustrations, slides and e-books. Buyers find a product, pay once with Stripe and download the file from their dashboard.

- **Live site:** https://pixelmart-client-gray.vercel.app
- **Server repository:** https://github.com/alaminbd7598/pixelmart-server

## Purpose

Creators need a simple place to sell files, and buyers need to know what they are paying for. PixelMart checks every product before it goes on sale, shows reviews from real buyers only, and keeps the files private until a payment is verified.

## Key features

**For everyone**
- Search, category, price, rating and file type filters, sorting and pagination. They work together, run in MongoDB and live in the URL.
- AI product finder: describe a project and Gemini picks matching products from the live catalogue, with a reason for each.
- Product pages with a gallery, reviews from verified buyers and a link to the creator's public profile.
- Compare up to three products side by side.

**Buyer dashboard**
- Cart, order summary and Stripe Checkout. Express verifies the payment before anything unlocks.
- Purchases with transaction details, private downloads, wishlist, reviews and profile.
- A notice next to a purchased file when the seller releases a new version.

**Seller dashboard**
- Application form with Pending, Approved and Rejected status.
- Product upload with a private file, editing, archiving and the Admin's rejection reason.
- Sales, 10% commission, 90% net earnings, monthly charts and best sellers.

**Admin dashboard**
- Users (role, block, unblock), seller applications, products, categories, orders, payments and review moderation.
- Charts for revenue, sales, registrations and categories, calculated from the database.

**Optional requirements included:** Wishlist, Product Comparison and Product Update Notifications.

## How the two apps work together

The browser calls `/api/v1/*` on this site, and Next.js forwards the request to the Express server. Everything shares one origin, so there are no CORS problems. Better Auth runs here with the MongoDB adapter. It keeps the session in an HTTP-only cookie and issues a 15-minute JWT, which Express checks with the public keys from `/api/auth/jwks`.

Private pages read the session on the server before they render, so reloading one keeps a signed-in user in place.

## npm packages

| Package | Used for |
|---|---|
| next, react, react-dom | App Router application |
| typescript | Type checking |
| better-auth | Email and Google login, sessions, JWT |
| mongodb | Database driver for the Better Auth adapter |
| tailwindcss, daisyui | Styling and components |
| motion | Section transitions |
| recharts | Dashboard charts |
| @tanstack/react-query | Loading and caching API data |
| lucide-react | Icons |
| sonner | Toast messages |
| @fontsource-variable packages | Self-hosted fonts |

## Run it locally

Needs Node.js 20.9 or newer, MongoDB, and the server running on port 5000.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

| Variable | Meaning |
|---|---|
| `API_URL` | Address of the Express server. Needed when building |
| `MONGODB_URI`, `DB_NAME` | The same database as the server |
| `BETTER_AUTH_SECRET` | At least 32 random characters |
| `BETTER_AUTH_URL` | Address of this site. Optional on Vercel |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google login. The button is hidden without them |

Google redirect address: `<site>/api/auth/callback/google`

## Folders

```
src/app/(site)       public pages, cart, checkout and payment results
src/app/dashboard    buyer, seller and admin areas, each guarded by its layout
src/components       interface, grouped by area
src/lib              auth, API client, session and shared helpers
```
