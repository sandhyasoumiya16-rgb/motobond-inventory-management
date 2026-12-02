# Motobond Industries — Automotive Tape Inventory Management System (MERN Stack)

Full-stack MERN application built for **Motobond Industries** to manage ~200+ automotive adhesive tape SKUs, individual roll tracking in metres, precision roll-cutting workflows, multi-vendor procurement, low-stock alerts, and a B2B automotive landing page.

## Key Features
- **Company Landing Page (`/`)**: B2B industrial showcase for Motobond Industries, product categories, Tier-1 & Tier-2 automotive capabilities, contact/enquiry submission, SEO meta tags, Open Graph metadata, `robots.txt`, and `sitemap.xml`.
- **Employee Portal (`/employee`)**: Direct login-free access to view inventory by product & individual roll remaining lengths, record new stock receipts from vendors, execute atomic roll cuts (preventing over-cutting and retaining remaining roll lengths), and inspect full stock transaction logs.
- **Admin Portal (`/admin`)**: Direct login-free access to executive KPIs (total products, available rolls, total length in metres, total inventory value), low-stock alerts, full Product Management (add/edit/deactivate), Vendor Management with purchase history, and damaged roll quarantine.

## Tech Stack
- **Database**: MongoDB + Mongoose
- **Backend**: Node.js + Express.js
- **Frontend**: React 18 + Vite + Tailwind CSS + React Router

## Setup & Execution Instructions

### 1. Prerequisites
- Node.js v18+
- MongoDB (local replica set or MongoDB Atlas URI)

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Update MONGO_URI in .env if needed
npm run seed
npm run dev
```
The API server runs on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The React frontend runs on `http://localhost:5173`.
