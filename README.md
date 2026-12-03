# Motobond Industries — Automotive Tape Inventory Management System

Full-stack MERN application for managing automotive adhesive tape products, roll-level stock in metres, receipts, cuts, vendors, low-stock alerts, and procurement history.

## Live application

- Company landing page: https://client-motobond-inventory.vercel.app/
- Employee portal: https://client-motobond-inventory.vercel.app/employee
- Admin portal: https://client-motobond-inventory.vercel.app/admin

Both inventory portals are intentionally accessible without login credentials, as specified in the product requirements.

## Features

- **Company landing page (`/`)**: Company overview, tape categories, automotive industries and capabilities, contact/enquiry form, SEO metadata, Open Graph tags, `robots.txt`, and XML sitemap.
- **Employee portal (`/employee`)**: Search products and rolls, inspect individual remaining lengths, record stock receipts, cut rolls with remaining-length validation, and review stock history.
- **Admin portal (`/admin`)**: Inventory KPIs and charts, product add/edit/deactivation, vendor management and purchase history, low-stock alerts, and damaged-roll quarantine.
- Supports 200+ catalogue products and stores inventory, product, vendor, and transaction records in MongoDB.

## Tech stack

- MongoDB and Mongoose
- Node.js and Express
- React 18, Vite, Tailwind CSS, and React Router

## Local setup

### Prerequisites

- Node.js 18 or newer
- MongoDB local instance or MongoDB Atlas connection string

### Backend

In PowerShell:

```powershell
Set-Location server
npm install
Copy-Item .env.example .env
```

Set `MONGO_URI` in `server/.env` to your MongoDB connection string. Then start the API:

```powershell
npm run dev
```

The API listens on `http://localhost:5000`.

### Sample data (optional)

In a separate PowerShell window:

```powershell
Set-Location server
npm run seed
```

The seed script creates 200 synthetic tape products, sample vendors, rolls, and transactions. **It deletes existing products, rolls, vendors, and stock transactions in the configured database first. Only run it against a disposable development database.**

### Frontend

In a separate PowerShell window:

```powershell
Set-Location client
npm install
Copy-Item .env.example .env.local
npm run dev
```

The Vite development server runs on `http://localhost:5173`. Optional Google integrations can be enabled by setting these values in `client/.env.local`:

- `VITE_GA_MEASUREMENT_ID`: GA4 measurement ID (`G-...`); sends SPA page views when configured.
- `VITE_GOOGLE_SITE_VERIFICATION`: Search Console HTML-tag verification token.

These are optional public identifiers, not credentials. Add them as Vercel project environment variables and redeploy to enable the integrations in production.

## Build

```powershell
Set-Location client
npm run build
```

## AI tools and prompts

GitHub Copilot was used as a coding assistant. Representative prompt topics included implementing the PRD's inventory receipt/cutting/history workflows, clarifying product-form field labels, adding live inventory charts, and checking the landing page and portals against the PRD. Generated changes were reviewed and validated with project builds.
