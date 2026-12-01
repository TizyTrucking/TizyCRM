# PROJECT_BLUEPRINT.md — Tizy Trucking LLC CRM

Official company name: **Tizy Trucking LLC** (never "Tizy Dispatch LLC").

## Purpose
A modern, secure, modular web CRM that manages carrier leads, imports (CarrierSource, SAFER, manual research), verification, assignments, calls, follow-ups, reminders, performance reporting, and a separate Carrier Portal.

## Roles
Admin/Boss · Manager · Employee · Carrier Portal user. (Full rules are in the original master instructions, which remain the governing requirements.)

## Working rules
Inspect first · no overwriting without permission · one module at a time · test before moving on · no fake data in production · nothing is "complete" until implemented and tested · ask before irreversible decisions.

## Decision log
| # | Decision | Date |
|---|---|---|
| 1 | Develop locally on Windows; private GitHub repo; deploy on Vercel | 2026-11-26 |
| 2 | Supabase Free for development; upgrade to Pro before real production data | 2026-11-26 |
| 3 | Vercel approved for initial deployment | 2026-11-26 |
| 4 | Recommended stack approved, subject to compatibility review | 2026-11-26 |
| 5 | Owner supplies sample files; import must stay flexible | 2026-11-26 |
| 6 | Audit Logs visible to Admin (full) and Manager (operational scope) | 2026-11-26 |
| 7 | Reminders by in-app and email; Resend Free; cron-job.org Free; both replaceable | 2026-11-26 |
| 8 | Owner collects leads with own browser scripts; no scraping built; manual upload permanent | 2026-11-26 |
| 9 | Company name is Tizy Trucking LLC | 2026-11-26 |
| 10 | Carrier Cost Calculator is built separately later; no placeholder formulas | earlier |

## Compatibility review findings (Stage 1)
- Vercel Hobby is for personal, non-commercial use → paid plan before production.
- Resend Free: 100 emails/day, 3,000/month → digest-style reminder emails.
- Supabase Free: 500 MB, pauses after 1 week inactive, no automatic backups.
- No significant technical issue found with the approved stack; no stack changes proposed.
