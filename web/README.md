# web: HEAL THE D I backend and doctor portal

Next.js on Vercel (region `bom1`, Mumbai). Follows `.claude/skills/diabetes-monitoring-app/SKILL.md`.

- `src/lib/supabase/server.ts`: Supabase client with the user's session; RLS does the authorization.
- `src/lib/supabase/admin.ts`: service-role client, server jobs only.
- `src/proxy.ts`: refreshes the Supabase session cookie.
- `GET /api/health`: liveness and configuration check (no secrets, no PHI).

Storage rule: patient files (meal photos, prescriptions, lab PDFs, reports) go in private Supabase Storage buckets.
The Vercel Blob store is for public, non-patient assets only.

```bash
cp .env.example .env.local   # fill with a dev project, made-up data only
npm install
npm run dev
```
