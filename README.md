# BM SHAH ZILIYA — BMS Smart Campus

College Website & Academic Management Portal for **BM SHAH ZILIYA** (B.R.S. — Bachelor of Rural Studies).

## Overview
- **Tech Stack:** React + Vite + TypeScript + Tailwind CSS + shadcn/ui + Supabase (PostgreSQL)
- **Roles:** HOD, Faculty (including Semester Teacher), Student
- **Design:** Light Theme Only, Mobile-First, Emerald Green (`#145A43`) & Gold (`#C8A45D`)
- **Modules:** 14 finalized modules (Public Website & CMS, Student Registration & Approval, Faculty Management, Attendance, Leave, Timetable, Notices, Academic Calendar, Complaints, etc.)

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and fill in your Supabase credentials before running locally:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Cloudflare Pages Deployment

This app is configured for SPA deployment on **Cloudflare Pages** (with `public/_redirects` containing `/* /index.html 200` so client-side routes resolve cleanly on refresh).

### Dashboard Setup
1. In the Cloudflare Dashboard, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git** (or upload `dist/` via Direct Upload).
2. Configure the build settings:
   - **Project name:** `bm-shah-ziliya`
   - **Production branch:** `main`
   - **Framework preset:** `Vite` (or `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Add **Environment variables** (for both Production and Preview environments):
   - `VITE_SUPABASE_URL` — Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` — Your Supabase anonymous/public key
4. Deploy. Cloudflare Pages will serve `dist/` and copy `public/_redirects` to `dist/_redirects` for SPA routing.

### CLI Deployment (Wrangler)
If deploying locally via Wrangler:

```bash
npm run build
npx wrangler pages deploy dist --project-name bm-shah-ziliya
```
