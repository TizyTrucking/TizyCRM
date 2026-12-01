# SETUP_AND_DEPLOYMENT.md

## Part 1 — One-time tools on Windows
1. **Node.js LTS**: download from https://nodejs.org (choose "LTS"). Install with defaults.
2. **Git**: download from https://git-scm.com/download/win. Install with defaults.
3. **VS Code** (optional editor): https://code.visualstudio.com
4. **GitHub account**: sign up at https://github.com if you don't have one.
5. Open **PowerShell** and check:
```
node -v
npm -v
git --version
```
Each should print a version number. (Node 20.9 or newer is needed; the LTS release is fine.)
6. Tell Git who you are (once):
```
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

## Part 2 — Create the project
```
cd $HOME\Documents
npx create-next-app@latest tizy-crm --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```
If it asks extra questions, accept the defaults. Then copy this kit's `project-files` contents into the new `tizy-crm` folder and **Replace** when Windows asks (only the default `page.tsx` and `layout.tsx` are replaced).

## Part 3 — Run it
```
cd tizy-crm
npm run dev
```
Open http://localhost:3000. Stop with `Ctrl + C`. Then follow TESTING.md.

## Part 4 — Private GitHub repository
1. On github.com click **New repository**. Name: `tizy-crm`. Select **Private**. Do **not** add a README, .gitignore, or license.
2. Back in PowerShell inside `tizy-crm`:
```
git add .
git commit -m "Stage 1: project setup and documentation"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/tizy-crm.git
git push -u origin main
```
(Windows will open a browser window to sign in the first time.)
3. Before pushing, run `git status` and confirm `.env.local` and `node_modules` are not listed. If `.env.local` ever shows up, stop and ask.
4. Daily habit: `git add .` → `git commit -m "what changed"` → `git push`.

## Part 5 — Supabase (Stage 2, not yet)
Create one Free project when we reach Stage 2. Free limits: 500 MB database, projects pause after about one week of inactivity, no automatic backups.

## Part 6 — Vercel (after Stage 2)
Import the GitHub repo into Vercel; add environment variables in Vercel's settings. **Hobby is for personal, non-commercial use only**; use a paid plan for real company operations.

## Backup and recovery (to be completed in Stage 2)
- **Free plan:** scheduled export with the Supabase CLI (`pg_dump`), stored outside Supabase (e.g. a private cloud folder). Test a restore into a scratch project before trusting it.
- **Pro plan:** daily backups kept for 7 days, plus your own periodic exports.
- Migrations in `db/migrations` plus the original import files are the second line of recovery.

## Migration away from Supabase
Database data moves with a standard Postgres dump. Auth users, file storage, and RLS policies that use Supabase functions need separate replacement plans (see ARCHITECTURE.md §7).
