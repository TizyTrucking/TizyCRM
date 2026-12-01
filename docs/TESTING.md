# TESTING.md

## Stage 1 manual tests (you run these on your computer)
| # | What to do | Expected result |
|---|---|---|
| 1 | In the project folder run `npm run dev` | Terminal shows the app running at http://localhost:3000 with no red errors |
| 2 | Open http://localhost:3000 | Navy "Tizy Trucking LLC" banner, "Tizy Trucking LLC CRM", "Stage 1" message |
| 3 | Click "Check system health" (or open /api/health) | Text containing `"status":"ok"` and `"app":"Tizy Trucking LLC CRM"` |
| 4 | Run `npm run build` | Finishes with no errors |
| 5 | Run `npm run lint` | No errors |
| 6 | Confirm `.env.local` is NOT listed by `git status` | File is ignored |
| 7 | Push to GitHub and refresh the repo page | Files and docs appear; no `.env.local`, no `node_modules` |
| 8 | Search the repo on GitHub for "Dispatch" | No results for "Tizy Dispatch" |

## Future automated tests
Vitest for business logic (matching, normalization, permissions) · Playwright for end-to-end flows · explicit tests that an Employee cannot read another employee's leads or performance by changing URLs or API requests.
