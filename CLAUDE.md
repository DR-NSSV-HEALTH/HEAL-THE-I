# HEAL THE D I

Diabetes and prediabetes monitoring app (patient app + doctor portal).

**For every task in this repository, first load the `diabetes-monitoring-app` skill**
(`.claude/skills/diabetes-monitoring-app/SKILL.md`) and follow it: product scope, design system,
data model, clinical rules, safety guardrails, reports, privacy/regulation and release workflow.

- The project owner is a practising doctor. Clinical rules, thresholds and patient-facing medical
  text not written in the skill or `docs/clinical-rules.md`: ask, never guess.
- Clinical values: `docs/clinical-rules.md` wins over the skill; it is a draft until the owner signs off
  v1.0. Code reads the values from `config/clinical-rules.json`; after changing either file, run
  `node config/check-clinical-rules.mjs`. Device data, uploads, AI reading, duplicates and reports:
  `docs/architecture.md`.
- Guideline updates: follow `docs/guideline-watch/README.md`. A check finds and proposes changes; it never
  changes a clinical value. The doctor approves every change.
- Decided 16 Dec 2026: the mobile app is Flutter (`app/`); the backend is Next.js on Vercel (`web/`).
- CI: `.github/workflows/mobile-build.yml` builds the APK and an unsigned iOS build and publishes them
  as a GitHub Release.
- Use made-up patient data only.
