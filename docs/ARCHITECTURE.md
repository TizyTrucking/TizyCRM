# ARCHITECTURE.md — Tizy Trucking LLC CRM

## 1. Approved stack
Next.js (TypeScript, App Router) · Tailwind CSS + shadcn/ui · PostgreSQL on Supabase · Supabase Auth · Drizzle ORM + SQL migrations · SheetJS (Excel) + Papa Parse (CSV) · Zod · Resend (email) · cron-job.org (scheduler) · Vercel (hosting) · GitHub (private repo).
Exact package versions are fixed at install time in Stage 1 and recorded in `package.json` and `package-lock.json`.

## 2. Layers (keep these separate)
1. **UI** (`src/app`, `src/components`, `src/features`): screens only. No business rules.
2. **Services** (`src/server/services`): business rules (import, matching, assignment, follow-up, permission checks).
3. **Repositories** (`src/server/repositories`): the only code that talks to the database.
4. **Providers** (`src/server/notifications/providers`, `src/server/scheduler`): replaceable adapters for email and scheduling.

Rule: UI → services → repositories → database. A screen never queries the database directly.

## 3. Folder map
```
src/app/            routes and API endpoints
src/components/     shared UI (sidebar, tables, cards)
src/features/       per-area UI (admin, manager, employee, portal)
src/lib/            config, helpers (company name lives in lib/config/company.ts)
src/server/auth/    login/session/permission helpers
src/server/db/      connection and schema definitions
src/server/repositories/
src/server/services/
src/server/imports/ pipeline + adapters/ (one adapter per data source)
src/server/notifications/providers/   email provider interface + Resend implementation
src/server/scheduler/                 secured endpoints called by an external scheduler
src/server/automation/                future ingestion API (structure only)
db/migrations/      versioned SQL migrations
docs/               project documentation
```

## 4. Import pipeline (one pipeline for manual upload and future automation)
`Upload → validate type/size → hash file → parse sheets → pick sheet roles → source adapter → normalize → map columns (editable) → validate → match → preview (new / existing / conflict / invalid) → confirm → commit in chunks → summary + error report`

- **Adapters:** each source (CarrierSource, SAFER, manual) converts its columns to a common carrier structure. A new source means a new adapter, not a rewrite.
- **Mapping:** unrecognised columns are kept in the snapshot, never dropped. Mapping templates are saved per source.
- **Idempotency:** the file hash plus a row hash means re-uploading the same file changes nothing.
- **Resumable:** commit is chunked and progress is stored, so a timeout can resume instead of restarting.
- **Safety:** spreadsheet cells beginning with `=`, `+`, `-`, `@` are treated as plain text; formulas are never executed.

## 5. Notifications and reminders
- A scheduler (cron-job.org initially) calls a secured endpoint, e.g. `/api/scheduler/reminders`, with a secret.
- The job finds follow-ups and tasks that need a reminder and inserts a `notification_event` with a unique dedupe key. Duplicate events cannot be created.
- Each event creates an in-app notification and an email delivery record. Delivery results are logged.
- **Email provider interface:** `EmailProvider.send(message)`. Resend is one implementation; switching providers means adding another implementation and changing one setting.
- **Scheduler independence:** the endpoint is plain HTTPS, so cron-job.org, Vercel Cron, or Supabase `pg_cron` can all trigger it.
- **Resend Free cap:** 100 emails/day. Reminders are therefore sent as **one digest per employee per run** instead of one email per event, with in-app notifications carrying the detail.

## 6. Hosting limits that matter
- **Vercel Hobby is non-commercial.** Its documentation restricts it to personal, non-commercial use. Use it for development only; production for Tizy Trucking LLC needs a paid Vercel plan.
- Hobby functions can run up to 5 minutes; large imports are chunked anyway.
- Built-in Vercel cron on Hobby is limited in frequency, which is why the external scheduler is used.
- **Supabase Free:** 500 MB database, projects pause after a week of inactivity, and automatic backups are not included. Pro adds daily backups kept for 7 days.

## 7. Portability
Moving the database elsewhere is mostly a connection-string and data-export job. **Not** portable by connection string alone: Supabase Auth users, Supabase Storage files, RLS policies that call Supabase auth functions, and any Supabase-specific extensions. These are tracked in SETUP_AND_DEPLOYMENT.md.

## 8. Carrier Portal and calculator
The portal is a separate route area and separate account table. The calculator is a planned module: its code and formulas will be supplied by Tizy and integrated unchanged. Nothing is invented here.

## 9. Future automation
The ingestion API, desktop agent, and central automation app are **not** built now. The CRM only provides the common import pipeline, `api_clients`, `ingestion_jobs`, and idempotency so a file-based agent can plug in later. Manual upload is permanent.
