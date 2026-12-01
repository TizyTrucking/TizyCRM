# ENVIRONMENT_VARIABLES.md (names only — never real secrets)

| Name | Where used | Secret? | Stage |
|---|---|---|---|
| `APP_BASE_URL` | Links in emails, redirects | No | 1 |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | No | 2 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server (public key; key naming will be confirmed against Supabase's current dashboard in Stage 2) | No (public by design) | 2 |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** | **Yes** | 2 |
| `DATABASE_URL` | **Server only** (migrations, ORM) | **Yes** | 2 |
| `EMAIL_PROVIDER` | Selects email provider | No | 13 |
| `RESEND_API_KEY` | **Server only** | **Yes** | 13 |
| `EMAIL_FROM` | Sender address | No | 13 |
| `CRON_SECRET` | Protects scheduler endpoints | **Yes** | 13 |

Rules: real values live in `.env.local` (your computer) and in Vercel's environment settings. They are never committed to GitHub and never placed in browser code. Anything starting with `NEXT_PUBLIC_` is visible to everyone, so it must never be a secret.
