# Northstar Job Application Portal

A full-stack hiring portal built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

- Public applicant portal: `/apply`
- Applicant confirmation: `/apply/success`
- HR login: `/hr/login`
- Protected HR dashboard: `/hr`

The requested stack is used without substitution. HR pages are server-rendered dynamically and are never placed in a shared server cache.

## Features

### Applicant portal

- Full name, email, phone, position, experience, and cover note fields
- Drag-and-drop CV selection with a selected-file preview
- PDF, DOC, and DOCX validation, limited to 5 MB
- Client-side and server-side validation
- Direct upload to a private Supabase Storage bucket using a server-generated signed upload URL
- Server download and file-signature verification before the application is saved
- Random UUID storage paths; original filenames are not used in Storage
- Postgres-backed rate limiting
- Responsive confirmation page

### HR portal

- Supabase email/password authentication
- HR role stored in `public.hr_users`
- Proxy redirect for signed-out users plus server-side role checks
- Search by name/email and filters for position/status
- Status management: New, Reviewed, Shortlisted, Rejected
- Full application detail view
- CV downloads through 60-second signed URLs
- Filtered CSV export with spreadsheet-formula protection
- Logout and a dedicated unauthorized-access page

## Tech stack

- Next.js 16 (App Router, Proxy, Server Actions, Route Handlers)
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase Postgres, Auth, and Storage
- Zod for validation
- Node built-in test runner with `tsx`

## Project structure

```text
src/
  app/
    api/applications/
      upload-url/route.ts       # Creates a private-storage upload capability
      route.ts                  # Verifies the CV and inserts the application
    apply/                      # Public applicant pages
    hr/
      actions.ts                # Login, logout, and status actions
      login/                    # HR login
      unauthorized/             # Signed-in non-HR users
      (dashboard)/              # HR-only layout, dashboard, details, CV route
    page.tsx                    # Careers landing page
  components/                   # Forms and reusable UI
  lib/
    auth.ts                     # Session and HR authorization helpers
    applications.ts             # HR-only data access
    constants.ts                # Positions, statuses, CV rules
    rate-limit.ts               # Hashed-IP rate-limit helper
    supabase/                   # Browser/server/admin clients
    validation.ts               # Shared schemas and file/CSV validation
proxy.ts                        # /hr session redirect and refresh
supabase/
  schema.sql                    # Tables, RLS, storage, rate-limit function
  seed_hr_user.sql              # Manual first-HR-user template
scripts/
  create-hr-user.mjs            # HR bootstrap script
```

## Prerequisites

- Node.js 20.9+ (Node 22 or 24 LTS recommended)
- npm
- A Supabase project

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create the database schema

1. Open the Supabase SQL Editor.
2. Run [`supabase/schema.sql`](supabase/schema.sql).
3. Confirm the `cvs` storage bucket is private.

The script creates:

- `applications`
- `hr_users`
- `application_rate_limits`
- RLS policies for applicant inserts and HR reads/updates
- A trigger that lets HR change only `status`
- A private `cvs` bucket with a 5 MB limit
- Storage read access restricted to HR users
- The service-role-only rate-limit RPC

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in:

| Variable | Exposure | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Anonymous client key; RLS remains mandatory |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Storage administration and rate-limit RPC |

Never prefix the service-role key with `NEXT_PUBLIC_`, commit `.env.local`, or expose it in client code.

### 4. Create the first HR user

Option A — bootstrap script:

```bash
npm run create:hr -- hr@example.com 'a-strong-unique-password'
```

The script creates a confirmed Auth user and inserts their ID into `hr_users`. If the Auth user already exists, it grants the HR role to that user instead.

Option B — Supabase dashboard:

1. Create the user under Authentication.
2. Copy their user ID.
3. Replace the placeholder in [`supabase/seed_hr_user.sql`](supabase/seed_hr_user.sql) and run it in the SQL Editor.

An authenticated account without an `hr_users` row cannot read or update applications.

### 5. Start the app

```bash
npm run dev
```

Open:

- `http://localhost:3000/apply`
- `http://localhost:3000/hr`

## Validation and security behavior

- Applicant fields are validated with Zod in the browser and again in the API route.
- CV extension, declared size, and declared MIME type are checked before an upload capability is issued.
- Supabase Storage independently enforces the bucket size and MIME allow-list.
- The submission route downloads the stored object with the service role and checks its actual size and file signature before inserting the application.
- Invalid objects are removed from Storage.
- Storage keys use `cvs/<uuid>.<ext>`.
- The bucket has no public read policy. Applicants never receive a CV read URL.
- HR CV links are generated on demand and expire after 60 seconds.
- Application submissions are limited to 5 per hashed client IP per hour. Upload-capability requests are limited to 10 per hour.
- Rate-limit counters are updated atomically in Postgres. Raw IP addresses are not stored; only SHA-256 hashes are stored.
- RLS allows public inserts but no public selects. HR reads and updates require an `hr_users` row.
- CSV cells beginning with `=`, `+`, `-`, `@`, tab, or carriage return are neutralized to reduce spreadsheet-injection risk.

The confirmation page does not send an email; it confirms receipt in the browser as requested.

## Testing

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

The automated tests cover application validation, CV extension/size checks, PDF/DOC/DOCX signatures, and CSV escaping. Live Supabase integration requires a configured project and HR user.

## Deployment guide — Vercel + Supabase

### Supabase

1. Run `supabase/schema.sql` in the production project.
2. Verify the `cvs` bucket is private and has the 5 MB limit.
3. Create the first HR user with the bootstrap script or the manual SQL template.
4. In Authentication settings, set the Site URL to the production Vercel URL and add any custom-domain URL you use.
5. Keep email confirmations enabled for normal signups; the bootstrap script creates HR users with confirmed emails.

### Vercel

1. Push the project to a Git provider and import it into Vercel.
2. Use the Next.js preset and the repository root as the project directory.
3. Add all three environment variables from `.env.example` to Production and Preview.
4. Deploy.
5. Visit `/apply`, submit a test application, then sign in at `/hr/login` with the HR account.
6. Verify search, filters, status changes, detail view, CV download, and CSV export.

CV files upload directly from the browser to Supabase Storage, so the 5 MB file does not pass through Vercel’s smaller Route Handler body limit. Only the small JSON submission and verification request reach Next.js.

## Customizing positions

Edit `POSITIONS` in [`src/lib/constants.ts`](src/lib/constants.ts) and update the matching `applications_position_allowed` check constraint in [`supabase/schema.sql`](supabase/schema.sql). Both lists must stay in sync.

## Operational notes

- Abandoned uploads can remain in the private bucket if an applicant uploads a CV but never completes submission. Remove unreferenced objects from the Supabase Storage dashboard when needed.
- File-signature validation is not malware scanning. Keep antivirus scanning in front of downloaded CVs if your organization requires it.
- For a high-traffic deployment, add a CDN/WAF rule in addition to the database limiter.
