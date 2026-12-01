# DEVELOPMENT_ROADMAP.md

Rule: one module at a time → test → your approval → next module.

| # | Stage | Main deliverable |
|---|---|---|
| 1 | Project setup and architecture | Local app runs, GitHub repo, docs, health check |
| 2 | Database and authentication | Supabase project, first migration, login |
| 3 | Roles and permissions | Roles, permission checks, RLS, security tests |
| 4 | Shared layout and theme | Sidebar, top bar, light/dark mode, reusable table |
| 5 | Admin dashboard | Admin pages |
| 6 | Manager dashboard | Manager pages |
| 7 | Employee dashboard | Employee pages |
| 8 | Carrier and lead management | Carrier list, profile panel |
| 9 | Flexible imports | CarrierSource and SAFER imports, mapping, preview, reports |
| 10 | Categories and research tags | Category/tag management and filters |
| 11 | Assignments | Individual and bulk assignment, history |
| 12 | Calls, statuses, follow-ups | Call logging and follow-up scheduling |
| 13 | Notifications and reminders | In-app plus email, scheduler endpoint, delivery log |
| 14 | Reports and analytics | Daily/weekly/monthly reports, targets |
| 15 | Carrier Portal | Portal and calculator integration (when files provided) |
| 16 | Security review, testing, deployment | Final review, production setup |
| 17 | Future automation | Separate project, later |

## Adjustment proposed (for your information)
The stage order is unchanged. One dependency note: dashboard stages 5–7 will show limited data until stages 8–12 exist; only clearly labelled development test data is used, never in production.

## After each stage
What was built · how to test · what is complete and incomplete · known limitations · PROGRESS.md updated.
