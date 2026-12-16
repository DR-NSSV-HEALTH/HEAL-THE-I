# Architecture: HEAL THE D I

How the app turns glucose, medicine, food, activity, sleep and device data into validated records, personal observations and doctor reports.

Written 16 December 2026 from the owner's "Clinical rules & AI personalisation framework, India". The project skill (`.claude/skills/diabetes-monitoring-app/SKILL.md`) has the stack, the data model and the guardrails, and `docs/clinical-rules.md` has every clinical value. Where this file and the clinical rules differ, the clinical rules win. Numbers like (13.8) refer to rules in `docs/clinical-rules.md`.

**Status: design.** None of this is built yet. The build order in the skill (§9) says what comes in which version.

## 1. The central flow

Establish a baseline → collect data → validate data → identify patterns → analyse individual responses → personal observations → clinician review → track improvement.

The main purpose is to show how each person's glucose responds to food, medicines and their timing, activity, weight, sleep and routine, over 4, 8 and 12 weeks (15.1). It is not mainly a low-glucose prevention app, but the low-glucose safety steps and emergency escalation are always on (section 7 of the clinical rules).

## 2. One pipeline for every source

```
SOURCES
  typed in the app
  Apple Health (iPhone) · Health Connect (Android)
  maker APIs, later (e.g. Fitbit, Garmin, WHOOP, Oura, Samsung)
  uploads: screenshots, PDF, CSV and JSON exports
        │
        ▼
INGESTION (server)
  1. keep the original, unchanged ................ raw_imports
  2. exact-duplicate check (file fingerprint)
  3. AI reading (images and PDFs only) ............ extractions
  4. validation: quality, plausibility, units, period, patient
  5. duplicate checks on the values
  6. review screen: accept · edit · re-upload
        │
        ▼
CONFIRMED RECORD ................................... typed tables + measurements
        │
        ├──▶ derived metrics: daily totals, averages, time in range (recomputable)
        ▼
ENGINES (separate modules)
  clinical rules ──────▶ statuses, safety screens, flags
  personalisation ─────▶ personal observations
  decision support ────▶ suggestions for the clinician only (version 3)
        │
        ▼
OUTPUTS: app screens · alerts · reports (7, 14, 28, 56, 84 days) · doctor portal
```

How each source uses the pipeline:

| Source | Steps used | Review screen |
|---|---|---|
| Typed in the app | 4 and 5 (entry checks, section 2 of the clinical rules) | no: the patient typed it |
| Apple Health / Health Connect / maker API | 1, 4 and 5; the platform's own record id prevents re-imports | no: maker-reported data, shared with the patient's permission. Values that fail validation are held for the patient to check |
| Screenshot or file upload | all six | yes, always (7.10, 13.10) |

Pipeline rules:

- The original file or payload is kept unchanged, separate from processed values and derived metrics (13.3).
- Nothing is deleted automatically; each step stores its result with the original (14.6).
- Only accepted, validated values reach the confirmed record (13.10).
- Every step can be re-run safely: re-running an import never creates a second copy.
- Derived metrics are always recomputed from the confirmed record, never edited by hand.

## 3. The standard measurement structure

Every measurement, from any source, carries the same fields (13.2):

| Field | Meaning |
|---|---|
| `patient_id` | whose record |
| `type` | from `measurement_types` (for example glucose, steps, resting_heart_rate, sleep_duration), which also holds the canonical unit, the plausible range (13.7) and the definition |
| `value`, `unit` | stored in the canonical unit; the original value and unit are kept as well |
| `measured_at`, `device_tz` | when it happened |
| `period_start`, `period_end` | for summaries (a day's steps, a week's average) |
| `source_app`, `source_device` | for example Apple Health and Apple Watch, or a Fitbit report |
| `acquisition` | `direct \| screenshot \| pdf \| file \| typed \| clinic` |
| `original_record_id` | the platform's record id, or the upload id and position |
| `raw_import_id` | link to the kept original |
| `validation_status` | `pending \| valid \| needs_review \| rejected` |
| `extraction_confidence` | `high \| moderate \| low`, only for AI-read values (13.8) |
| `duplicate_status` | `unique \| exact_duplicate \| possible_duplicate \| overlapping_summary \| update` |
| `confirmation_status` | `unconfirmed \| confirmed \| corrected`, with `confirmed_by` and `confirmed_at` |

- Clinical entities keep their own typed tables (glucose readings, CGM points, medicines, insulin doses, meals, labs, symptoms), each with these fields.
- Wearable and lifestyle data go in one `measurements` table keyed by type: steps, distance, active minutes, exercise, heart rate, resting heart rate, HRV, sleep duration and stages, calories, workouts, sedentary time, weight and body composition.
- Values whose units or definitions differ are never combined (13.3). For example, "time asleep" and "time in bed" are different types, and so are "active calories" and "total calories".
- The tables are listed in the skill, §4.

## 4. Device and platform connections

**Route 1: the platform hubs (start here).** Apple Health on iPhone (HealthKit) and Health Connect on Android, through the Flutter `health` package. Many watches, bands and rings write into one of these hubs, so one connection can cover several makers. The patient chooses which data types to share, and the app asks only for the types it uses (13.11).

**Route 2: maker APIs (later, one at a time).** Makers such as Fitbit, Garmin, WHOOP, Oura and Samsung offer their own APIs or SDKs. Each has its own registration, approval and terms, and some require a business partnership. Add one only after checking its current terms, the data it provides and the data-processing agreement. Don't assume a maker offers an open API.

**Route 3: uploads.** Screenshots and exports: Apple Health exports, Health Connect exports, Fitbit, Garmin, WHOOP or Oura reports and other apps, as images, CSV, PDF or JSON. This works for every maker from the start.

| Ecosystem | Route 1 (hub) | Route 2 (maker API) | Route 3 (upload) |
|---|---|---|---|
| Apple Watch, Apple Health | yes | — | yes |
| Android Health Connect | yes | — | yes |
| Google Fit | Google has been moving developers from the Google Fit APIs to Health Connect: use Health Connect, and check the current status | — | yes |
| Fitbit, Samsung Health, Garmin, WHOOP, Oura | where the maker's app writes to Apple Health or Health Connect (check each one) | after registration or approval | yes |
| Other watches, bands and rings | where they write to a hub | — | yes |

Sync rules:

- Sync incrementally (only new or changed records since the last sync), and store each platform record id so a record is never imported twice.
- Record the source device, measurement time, units and sync status for every record (13.2).
- Hub data can arrive late and in batches, so it is never used for real-time alerts (7.9).
- Disconnecting stops the sync at once. The patient can also ask for the imported data to be deleted.

## 5. AI reading of images and files

What it must do and must never do is set by the clinical rules (13.5–13.10). How it works:

1. The app uploads the file to a private Supabase Storage bucket through a short-lived signed upload URL. Patient files never go to Vercel Blob.
2. The server computes the file fingerprint (SHA-256) and an image fingerprint (perceptual hash) and runs the first duplicate checks (§6) before calling the AI.
3. The server sends the image or PDF to the AI service and asks for a fixed output format: source app or device, the patient name if visible, the reporting period, and for each value its type, number, unit, date and time or period, the label it was read from, a confidence class (high, moderate or low) and a note on anything unclear. The instructions say never to guess a value that isn't clearly visible, and the validation step checks for it.
4. Validation (13.6, 13.7) runs on the result. A name that doesn't match the patient is flagged. Implausible values are held for review.
5. The review screen (13.9) shows the result, and the patient accepts, edits or re-uploads. Low-confidence results can't be accepted; the app asks for a clearer screenshot or the original export.
6. On acceptance, the confirmed values are written with their provenance. The AI's original reading and every correction are kept for audit (13.10).

**Requirements for the AI service** (not chosen yet; the owner approves the vendor before any real patient data is sent, skill §8):

- reads images and PDFs, and returns output in a fixed schema;
- has a DPDP-compliant data-processing agreement, no training on our data, and zero or minimal data retention where offered;
- processes data in India where possible: confirm which regions the vendor or cloud platform actually offers for the chosen model;
- each extraction stores the service, model version and instruction version, so results can be audited and re-run;
- before release, a test set of made-up screenshots and reports with known values measures accuracy, and the test runs again whenever the model or instructions change.

## 6. Duplicate prevention

The checks run in this order (14.1–14.7):

1. **File fingerprint** (SHA-256). The same file uploaded again is an exact duplicate: it isn't processed again, and the patient is told (14.2).
2. **Image fingerprint** (perceptual hash, compared by Hamming distance). It catches the same screenshot after resizing or compression. A close match is a possible duplicate: the patient sees it beside the earlier upload and chooses "same data" or "new data" (14.3). Tune the distance threshold on test images.
3. **Source and period.** Same source app, same patient and same reporting period as an earlier upload: compare the values.
4. **Values.** Same type, measurement time and value as a stored record: a repeat, not stored again (14.7). Same period with different values: an updated report, so the original is kept and the newer version is processed as an update (14.5).
5. **Overlapping summaries from different sources**, for example phone and watch steps for the same day: both are kept and marked as overlapping, and daily totals use one primary source per day (14.4).

Each check's result is stored with the original (14.6).

## 7. The three engines

They are separate modules with separate tests, so a change in one can't silently change another (16.2).

| Engine | Does | Reads | Writes | Never |
|---|---|---|---|---|
| Clinical rules | applies thresholds, targets and the safety workflows | confirmed data, `config/clinical-rules.json` and per-patient targets | statuses, safety screens and flags; every result records the rules version | runs in production with a draft rules file |
| Personalisation | finds patterns in one person's data, comparing like with like: meals, times of day, activity, sleep, medicine timing, weight | confirmed data only | observations with their period and evidence counts (15.3, 15.4) | claims a cause, gives treatment advice, or changes a threshold |
| Clinical decision support | suggestions for the clinician, such as review items | results of the other two engines | clinician-only suggestions in the doctor portal (16.3) | shows suggestions to patients, changes medication, or calculates doses |

- **Clinical rules:** pure functions in `app/lib/clinical/` and `web/src/lib/clinical/`, each citing its rule number, with unit tests on known values. Server results are the source of truth for reports (skill §5). `config/clinical-rules.json` is the machine copy of the clinical rules: after changing it or the document, run `node config/check-clinical-rules.mjs`. The server serves the current version, and the app bundles a copy at build time so the safety screens work offline.
- **Personalisation:** runs on the server on a schedule (Vercel cron) and when a report is generated. It uses only confirmed data, needs the minimum evidence in 15.4, and its wording comes from `docs/clinical-content/` (15.6).
- **Clinical decision support:** version 3, after the regulatory review (skill §8). Suggestions that feed care decisions can raise the app's medical-device class.

## 8. Reports

- Periods: 7, 14, 28, 56 and 84 days (12.5). Contents: 12.6. Data sufficiency: 12.1. "Improved", "worse" or "about the same": 12.7. Never "remission" (12.8).
- Generated on the server. The PDF goes to private Supabase Storage; the metrics JSON and the rules version go in `reports`.
- The patient sees a report after the doctor marks it reviewed (skill §7).

## 9. Indian requirements

- **Food:** an Indian regional food database (rice, chapati, idli, dosa, dal, millets and local dishes) with portion sizes and carbohydrate. Check the licence of the source (for example the Indian Food Composition Tables from NIN-ICMR) before bundling it.
- **Medicines:** Indian generic and brand names, each mapped to the generic name and class the clinical rules use. Choose a licensed source.
- **Languages:** English first, then Hindi, Telugu and other regional languages, using ARB files and Noto Sans fonts.
- **Clinical:** Asian Indian BMI and waist cut-offs, and prediabetes screening (clinical rules sections 10–11).

## 10. Privacy and security for this design

- Consent before each platform connection, listing the data types; only the permissions needed; disconnect at any time (13.11).
- Uploaded third-party screenshots are used only for the stated purposes. Research needs a separate opt-in consent.
- Encryption in transit (TLS) and at rest (Supabase). RLS on every new table, with tests. Reads and writes are audited. No health data in logs, analytics or notifications.
- The AI service and each maker API need an approved data-processing agreement before real patient data reaches them.

## 11. Guideline watch (keeping the rules current)

Rules: `docs/clinical-rules.md` section 18. How a check is run: `docs/guideline-watch/README.md`.

```
scheduled check (monthly; extra ADA checks in Dec–Jan)
   → reads the sources in config/clinical-rules.json (guideline_sources)
   → writes docs/guideline-watch/YYYY-MM-DD.md (always, even "no change")
   → if a rule is affected: branch + draft pull request, changes marked [new], status "proposed"
   → urgent safety notice: the clinical owner is told within 1 working day
   → clinical owner approves by rule number → new rules version → release
```

- **Detects and proposes; never applies.** The check script fails if `governance.guideline_watch.auto_apply` is anything but `false`, and it warns when a source hasn't been checked within 37 days (`check_every_days` + 7).
- **Runner.** A Claude Code scheduled task is the simplest runner, because reading a guideline and comparing it with a rule needs judgement, not just a page-change detector. A Vercel cron job could add a cheap "page changed" alert later. Neither touches patient data.
- **Versions in the running system.** The server serves only an approved rules version, and the app bundles a copy at build time (§7). Every result and report records the version it used. Old reports are never recalculated silently (18.6).
- **No patient data** goes into check reports, prompts or pull requests.

## 12. Open decisions

| Decision | Who decides |
|---|---|
| The AI service for reading images and PDFs (§5) | owner approves; developer compares the options |
| Which maker APIs to add, and in what order (§4) | owner and developer |
| Sources and licences for the food and medicine databases (§9) | owner and developer |
| IDRS permission from the Madras Diabetes Research Foundation (11.4) | owner |
| Regulatory review of personal observations and decision support (skill §8) | owner, with a regulatory consultant |
| The open clinical questions (`docs/clinical-rules.md` §17) | owner |
| Whether to adopt ADA Standards of Care 2027, and who reads its full text to verify the details marked *to verify* (clinical rules Q23) | owner |
| Setting up the monthly guideline check as a scheduled task (§11) | owner approves; Claude or the developer sets it up |
