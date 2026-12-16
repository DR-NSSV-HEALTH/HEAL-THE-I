# HEAL THE D I

Diabetes and prediabetes monitoring app (patient app + doctor portal).

**For every task in this repository, first load the `diabetes-monitoring-app` skill**
(`.claude/skills/diabetes-monitoring-app/SKILL.md`) and follow it: product scope, design system,
data model, clinical rules, safety guardrails, reports, privacy/regulation and release workflow.

- The project owner is a practising doctor. Clinical rules, thresholds and patient-facing medical
  text not written in the skill or `docs/clinical-rules.md`: ask, never guess.
- Decided 16 Dec 2026: the mobile app is Flutter (`app/`); the backend is Next.js on Vercel (`web/`).
- CI: `.github/workflows/mobile-build.yml` builds the APK and an unsigned iOS build and publishes them
  as a GitHub Release.
- Use made-up patient data only.
