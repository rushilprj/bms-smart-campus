# B. M. Shah Mahavidyalaya, Ziliya | V2 frontend

This package contains the React frontend based on rushilprj/bms-smart-campus at 2b4d82e12c021afcb06bf9da3d6519273584aeb0. It is intended for review on a separate branch. Keep the existing Supabase database, migrations, storage and Edge Functions. Those services are outside this archive.

## Start the configured portal

On Windows, extract the archive to a new folder. Double-click Start-BMS.cmd inside bms. Keep that window open while using the portal. The first run needs internet access to the npm registry, Node.js 22.12+ and npm. The launcher checks publicly readable data and starts Vite on this computer. Press Ctrl+C to stop.

The supplied .env.local includes the project address and publishable browser key only. It is ignored by Git. Treat this as a real project. Form submissions and HOD changes could affect college records. Use staging accounts for write tests. No Supabase owner login is needed to run the frontend.

For a read-only connection report, open BMS_Supabase_Check.html at the top level. It queries Auth health, active courses, BRS semesters, public notices and banners. It never signs in. The file includes the initial client configuration. To regenerate it after switching projects, run `node scripts/make-check.mjs` inside bms. The equivalent terminal command is `npm run check:connection`. Network failures and missing access are reported separately. Neither test verifies authenticated access or Edge Functions.

## Offline review

Extract the complete ZIP, then double-click index.html at the top level. The separate BMS_V2_Preview.html is identical. Opening bms/index.html from disk redirects to that top-level file. Use the top strip to switch between examples. The preview uses substitute React tooling, sample counts, local images and disabled inputs. It cannot log in, send data, or approve records. Some links lead outside the preview. Check the production build on real phones before release.

The top-level index.html is a standalone review copy. Deploy only the Vite build output from bms/dist after configuring and testing the backend.

## Install and integrate

1. Check out a branch from the base revision or compare against the current branch. Review the list below. Merge the changed files and new media without replacing unrelated team changes.
2. Use an environment with Node 22.12+ and registry access. Run `npm ci` in the folder containing package.json.
3. The supplied .env.local is already set. For a separate staging deployment, configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY with that project's browser settings. Keep service credentials out of this app.
4. Run `npm run build` and `npm run dev`. Test with staging accounts. Cloudflare Pages uses the dist directory and public/_redirects for client routes.
5. Keep the previous Pages release available for rollback. This handoff changes no production data or deployment.

## Release checks

- Review the light layout at 320, 360, 390, 768, 1024 and 1440 px. Check the full name, mobile menu, two login options, keyboard focus, password controls, approval shortcut and notice cards.
- Verify phone and desktop CMS banners, swipe controls, reduced motion, missing images, and notices with empty data and connection errors.
- Test B.R.S. registration with and without an enrollment number or photo. The UI skips upload for a missing photo and sends an empty string for profile_photo_url to match the existing non-null string type. Confirm the deployed register-student function accepts it before release.
- Confirm pending students cannot sign in. Test HOD approval, active student login and faculty login. Confirm archived accounts can view only their own history and the server denies updates to graduated records. Hiding editing controls in the interface is only one layer.
- Test the semester teacher's daily attendance and day rollover in India time with staging data. Existing attendance and authorization logic is unchanged.
- Check that HOD totals match the student list, including rosters above the database page limit.
- Verify reuse permission and current accuracy for the seal from https://share.gemini.google/hJ9XI5tyWDD2 and archive photos and fallback contact details from https://bmmvzilia.org/ before publishing.

## Verification performed

Nine offline connection tests cover success, permission errors, missing courses, semester validation, malformed responses and network failure. Run `npm run test:connection` to repeat them. Live requests could not resolve the Supabase host in the development environment. No backend settings were changed.

The application graph parsed with 38 modules. Thirteen routes rendered to static markup with sample dependencies. The pagination helper passed empty, single-record, 500, 1,000 and 1,253-record fixtures and two error cases. The exact locked toolchain could not be installed offline. Production TypeScript compilation, browser rendering, authenticated sign-in, writes and database policies remain unverified.

## Changed and new frontend files

- .env.local (client configuration for this copy)
- Start-BMS.cmd
- package.json
- scripts/check-connection.mjs
- scripts/check-connection.test.mjs
- scripts/make-check.mjs
- src/contexts/AuthContext.tsx
- src/lib/supabase.ts
- src/main.tsx

- index.html
- public/campus.jpg
- public/field.jpg
- public/gate.jpg
- public/seal.webp
- public/spinning.jpg
- REMAKE.md
- src/components/auth/AuthLayout.tsx
- src/components/dashboards/DashboardLayout.tsx
- src/components/public/LogoLoader.tsx
- src/components/public/PublicLayout.tsx
- src/index.css
- src/lib/studentPages.ts
- src/pages/auth/LoginPage.tsx
- src/pages/dashboards/RoleDashboards.tsx
- src/pages/hod/HodStudentsPage.tsx
- src/pages/public/HomePage.tsx
- src/pages/public/PublicFacultyPage.tsx
- src/pages/public/PublicGalleryPage.tsx
- src/pages/public/PublicInfoPages.tsx
- src/pages/public/StudentRegisterPage.tsx
