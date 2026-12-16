---
name: diabetes-monitoring-app
description: Build, design or review the Flutter diabetes-monitoring app (Supabase + Vercel): Lumia/nokia music app UI system, clinical data rules, safety guardrails, wearable and upload data, personalised reports, store release.
---

# Diabetes Monitoring App — Project Skill

Use this skill for any work on this project: planning, Flutter / Supabase / Vercel code, screen design, clinical logic, reports, PR reviews and store releases.

The project owner is a practising doctor. Clinical decisions belong to the doctor. If a clinical rule, threshold or patient-facing medical text isn't written in this skill or in `docs/clinical-rules.md`, **ask. Never guess.**

A friend already did the initial setup. Before restructuring anything, read the existing repo (pubspec.yaml, folder layout, Supabase config, CI files) and fit into it. Propose moves; don't silently rewrite.

The app's working name is **HEAL THE D I**. The functionality below merges the "HEAL THE D I App Functionality Spec" (draft for clinical review, 16 December 2026). Every clinical value taken from that spec is a proposed default until the doctor signs it off in `docs/clinical-rules.md`.

**Decided: app framework.** The owner chose Flutter on 16 December 2026, so the React Native + Expo steps in the functionality spec don't apply. The mobile app lives in `app/` and the backend is Next.js on Vercel in `web/`.

**Decided: clinical rules and personalisation framework.** On 16 December 2026 the owner gave the "Clinical rules & AI personalisation framework, India" (version 1.0 requirements): five clinical decisions, answers to the first eight clinical questions, and requirements for personal response analysis, wearables, uploads read by AI, duplicate prevention and reports. They live in three files:

- `docs/clinical-rules.md`: every clinical value, numbered. **On clinical values it wins over this skill.** Values marked **Decided** come from the owner; values marked **[new]** are proposals waiting for a decision.
- `config/clinical-rules.json`: the machine copy of those values, which the code reads. `node config/check-clinical-rules.mjs` checks that the two files agree.
- `docs/architecture.md`: how data from typing, devices and uploads becomes validated records, personal observations and reports.

The rules stay a draft. Version 1.0 is marked approved only after the owner signs off the clinical rules, data validation, duplicate prevention and safety workflows.

---

## 1. Product scope

**What it is:** a health-monitoring app for iOS and Android, mainly for diabetes. It aims to:

- stop people with prediabetes from progressing further,
- monitor insulin resistance,
- follow people with diabetes mellitus on insulin and/or multiple-drug therapy, including those with symptomatic neuropathy or other diabetes-related complications.

**Core job:** between visits, patients record the basics: diet, exercise, medicines/insulin, sleep, weight and glucose (finger-prick/SMBG, including 1-hour and 2-hour after-meal readings, or continuous glucose monitoring). They type it, sync it from their phone or watch, or upload screenshots and files. The app turns this into individual **reports over 7, 14, 28, 56 and 84 days**. The reports fill the gap between review consultations by showing how each patient's glucose responds to diet and meal composition, medicines and their timing, activity, weight, sleep and daily routine, over 4, 8 and 12 weeks.

**Central flow (owner's framework):** establish a baseline → collect data → validate it → find patterns → analyse individual responses → personal observations → clinician review → track improvement. It is not mainly a low-glucose app, but the low-glucose safety steps and emergency escalation are always on (§6).

**Users**

| Role | Does | Surface |
| --- | --- | --- |
| Patient | logs data, gets reminders, sees own trends and reports | Flutter app |
| Doctor | links patients, sets targets and thresholds, reviews reports, writes notes | Doctor web portal (Vercel) |
| Caregiver (later) | read-only access the patient grants | Flutter app |

**Not in v1.** Don't build these without the owner's explicit go-ahead and the regulatory check in §8:

- anything that calculates or changes a medicine or insulin dose (bolus calculators, titration engines)
- diagnosis claims or automated treatment advice, including AI chat advice
- real-time CGM alarms (the CGM maker's own app does this)
- ads, or any third-party SDK that receives health data
- the pregnancy pathway. **Decided:** pregnancy is excluded from the standard adult pathway, and a separate, clinician-supervised pathway will be built later. Until then, follow clinical rules 7.22–7.24
- the clinical decision-support engine (suggestions for clinicians): version 3, after the regulatory review in §8

**Second module: prevention.** The app also screens and guides people who don't have diabetes but are at risk (prediabetes). See §5.4.

### 1.1 Patient app modules

| # | Module | What it does | Version |
| --- | --- | --- | --- |
| 1 | Login | Sign in with mobile number (OTP) or email. The consent screen comes first, before anything is stored. | 1 |
| 2 | Profile | Name, age, sex, height, weight, diabetes type and duration, vitals (BP, weight over time), allergies, previous treatment history. The patient can edit it later. | 1 |
| 3 | Prescription upload | The patient photographs the prescription. AI extracts medicine name, strength, dose, frequency and food instructions. **The patient or clinic confirms every line before any reminder starts.** The original photo is kept with the extracted list. | 1 |
| 4 | Medicine reminders | A schedule per medicine with exact times and food relation (e.g. 30 min before food, with the first bite, after food; defaults in §5.3). The patient taps Taken, Skipped or Snooze. Missed doses are recorded. Insulin reminders show the dose and insulin type. | 1 |
| 5 | Glucose logging | Slots: fasting, before meal, 1 h and 2 h after meal, bedtime, 3 am, random. Entry by typing, a photo of the glucometer screen, or a CGM chart screenshot or report. Date and time are editable; each reading gets a context tag. An **"I started eating"** button starts the after-meal timer: 2 hours by default, and the doctor can add a 1-hour reminder for a patient (proposed, clinical rules 9.8). | 1 |
| 6 | Meals, activity, sleep and weight | A simple meal note or photo, manual activity, sleep hours, weight and waist, in v1. In v2, steps, distance, active minutes, workouts, heart rate, resting heart rate, HRV, sleep and weight come automatically from Apple Health and Health Connect (module 12). | 1 / 2 |
| 7 | Symptoms and sick days | One-tap logs for low-sugar symptoms (sweating, shaking, confusion) and high-sugar symptoms in two groups (clinical rules 7.15–7.16): clinical review (great thirst, passing a lot of urine, unexplained weight loss, fatigue, blurred vision, dehydration) and emergency (vomiting, abdominal pain, drowsiness, abnormal breathing, confusion). Sick days (fever, infection, vomiting, diarrhoea, dehydration, eating less) start the sick-day steps (7.8). | 1 |
| 8 | Lab uploads | HbA1c, fasting and post-meal glucose, kidney and lipid tests as a photo or PDF. Values are extracted, then confirmed by the patient. Trend chart. | 1 / 2 |
| 9 | Device connections | Glucometer: photo or manual entry in v1. CGM: report upload first; a direct connection only where the maker grants access (Dexcom has a developer programme, with data delayed outside the US; Abbott FreeStyle Libre has no public API). Watches, bands and rings: module 12. | 1 / 3 |
| 10 | Patient insights | Weekly summary: average glucose, time in range, best and worst times of day, medicine adherence. Personal observations from the personalisation engine (§5.5): how this person's glucose responds to meals, activity, sleep and medicine timing, comparing like with like, only with enough data and with the counts shown. Observations describe associations, never causes, and never tell the patient to change a dose. | 2 |
| 11 | Safety alerts | Low or high readings trigger an on-screen instruction at once (§6). Emergency text and the clinic's contact are always visible. | 1 |
| 12 | Health data uploads and wearables | Two ways in, one standard data structure (clinical rules 13.1–13.2): direct connection (Apple Health and Health Connect first; maker APIs such as Fitbit, Garmin, WHOOP, Oura or Samsung later) and upload of screenshots or files (images, PDF, CSV, JSON). AI reads uploads. Every upload goes through validation, duplicate checks and a review screen (accept, edit or re-upload) before anything enters the record. Design: `docs/architecture.md`; rules: clinical rules sections 13–14. | 1 / 2 / 3 |

### 1.2 Doctor portal functions

- Patient list with latest readings, adherence and flags.
- Per patient: glucose by time of day, with fasting, 1-hour and 2-hour after-meal readings shown apart; averages over 7, 14, 28, 56 and 84 days, each with its number of readings and missing data; spikes and lows; HbA1c trend; activity, sleep and weight beside the glucose chart.
- **Review list:** pattern flags and trend alerts from repeated highs (clinical rules 7.7), uploads held for checking or marked as possible duplicates, and patients with a recorded pregnancy (proposed, 7.23).
- **Medicine timeline:** when each medicine or dose was started or changed, plotted over the glucose chart, so its effect can be seen.
- Adherence: doses taken versus missed.
- Activity and meal notes alongside readings.
- The doctor can edit the prescription. A change reaches the patient's reminders only after the patient confirms it.
- PDF reports per patient over 7, 14, 28, 56 and 84 days, each opening with a one-page summary and an individual pattern summary (full report in §7).
- The doctor sets individual glucose targets for each patient.

The app shows association, not proof. A glucose change after a new medicine can also come from diet, activity, illness or missed doses. Say this on the medicine timeline and in reports.

---

## 2. Architecture (from the team's sketch)

```
                 ┌──────────── Supabase ─────────────┐
Flutter app ───▶ │ Postgres DB · Auth · Storage      │ ◀─── Vercel (server)
(iOS + Android)  │ (meal photos, lab PDFs, reports)  │      · API routes
                 │ RLS on every table                │      · cron: reports, personal observations
                 └───────────────────────────────────┘      · doctor web portal

GitHub ──▶ CI (analyze · test · build) ──▶ TestFlight → App Store · Play internal → production
```

How typed entries, device data and uploads flow through validation, duplicate checks and AI reading into the record, and on to the three engines (clinical rules, personalisation, decision support) and the reports: `docs/architecture.md`.

Rules:

- **Supabase is the single system of record** for patient data. Files with patient data go in private Supabase Storage buckets guarded by RLS, not Vercel Blob. Use Vercel Blob only for public, non-patient assets, if at all.
- Keep data in India: choose the Mumbai region for the Supabase projects and for Vercel functions. Confirm the region is available on your plan at setup.
- The Flutter app uses the anon key plus the user's session, and **RLS does the authorization**. The service-role key lives only in Vercel environment variables and server code. Never put it in the app or in git.
- Offline-first: patients log in places with poor signal. Write to a local DB first (drift/SQLite), queue the sync and show an "unsynced" badge. In a sync conflict, keep both versions and flag them. Never drop a reading.
- Store timestamps as `timestamptz` plus the device time zone. Keep both `recorded_at` (when it happened) and `entered_at` (when it was typed).
- Three environments: dev, staging, prod. Each has its own Supabase project and keys. Never put real patient data in dev or staging.

### Default stack (check pub.dev / npm for current versions before adding anything)

- Flutter stable, Riverpod (state), go\_router (navigation), drift (local DB), supabase\_flutter
- the `health` package for Apple HealthKit and Android Health Connect (steps, distance, workouts, heart rate, resting heart rate, HRV, sleep, weight and body composition, glucose, and CGM data where the vendor writes it there)
- flutter\_local\_notifications for reminders; FCM/APNs for server pushes
- fl\_chart or CustomPainter for charts
- fluentui\_system\_icons (MIT) for Metro-style line icons
- flutter\_localizations + ARB files: English first, then Telugu and Hindi
- Web portal: Next.js on Vercel with Supabase Auth. Generate PDFs on the server (e.g. @react-pdf/renderer or pdf-lib).
- Phone-OTP login in India needs an SMS provider with a DLT-registered sender ID and templates.

---

## 3. Design system: Metro / Lumia, inspired by Nokia Music on the Lumia 925

The look is Windows Phone 8 "Metro" the way Nokia Music used it: panorama hubs over big artwork, huge lowercase light type, flat accent tiles and no chrome. **Take inspiration; never copy.** Don't use Nokia, MixRadio or Microsoft names, logos, icons or artwork, or the Segoe font files.

### 3.1 Principles

1. **Typography is the interface.** Big, light, lowercase headings do the navigating. Use few boxes and no dividers; whitespace separates things.
2. **Content over chrome.** Flat, edge-to-edge surfaces. No gradients, bevels, drop shadows, gloss or skeuomorphic textures.
3. **One accent colour** across the app, on a black (dark) or white (light) canvas.
4. **Motion gives depth:** tilt on press, turnstile page turns, panorama parallax.
5. **Clinical clarity beats style.** If a Metro idea hurts readability (clipping, low contrast, small text), readability wins.

### 3.2 Page anatomy

- Everything aligns on a 24 dp left edge: a 12 dp screen gutter plus 12 dp inset. Vertical rhythm uses 12 dp steps.
- Top: app name in small UPPERCASE (14–16 sp, semibold, +1 letter-spacing).
- Below it: the page title in large lowercase light type (about 52–56 sp).
- Bottom: the Metro app bar (§3.4).

### 3.3 Navigation patterns

**Panorama (home hub).** A wide, horizontally scrolling canvas, like Nokia Music's main screen.

- A giant lowercase light title (96–120 sp), wider than the screen, scrolls at about 0.4× content speed. The background image scrolls slower still (about 0.2×).
- Each section is about 88% of screen width, so the next one peeks in at the right edge. That peek is the swipe hint.
- Background: a full-bleed calm photo (food, walking, nature; licensed, or the patient's own) under a 40–60% black scrim. Never clinical or graphic imagery.
- Scrolling past the last section wraps back to the first.
- Sections:
  - **today**: latest glucose as a giant light numeral (72–96 sp) with unit, trend arrow and status word ("in range", "low"); time since the reading; next medicine due.
  - **log**: tile grid for glucose · meal · insulin · tablets · activity · symptoms · weight/BP · lab report.
  - **trends**: 14-day time-in-range bar, mini daily profile, adherence ring.
  - **reports**: latest monthly/quarterly report, doctor's notes, next review date.
  - **care team**: linked doctor, sharing and consent settings.

**Pivot (detail pages).** Sibling views under one topic, e.g. glucose → `readings · patterns · targets`, medicines → `today · schedule · history`.

- Headers are lowercase, 36–42 sp light. The selected header is at full opacity, the others at about 40%. Headers slide along as you swipe.
- At most about 5 pivot items.

**Lists.** Primary line 24–26 sp semilight; secondary line 14–16 sp at 60% opacity or in the accent colour. Long lists (medicines, foods) get a **jump list**: tapping a letter header opens a full-screen grid of letter tiles.

**Tiles.** Flat accent squares (and 2× wide tiles) with a white line icon and a lowercase label at the bottom left; 8–12 dp gutters. "Live" tiles show the latest value (e.g. `142 mg/dL · 10 min ago`) and may flip between two faces every few seconds. Stop flipping when reduce-motion is on.

### 3.4 Controls

- **App bar** (bottom): up to 4 circular-outline icon buttons (icon inside a 2 dp stroke circle). A `•••` at the right expands the bar to show button labels and lowercase text menu items. The primary action is something like `add reading`.
- **Message box**: a full-width panel at the top of the screen with a large title, body text and full-width, side-by-side lowercase buttons. Used for confirmations and the low-glucose flow.
- **Progress**: the five Metro dots sliding across the top edge for indeterminate loading.
- **Toggle**: a rectangular Metro switch with an on/off label.
- **Text inputs**: flat rectangle with a 2 dp border that turns accent on focus. Use a numeric keypad for readings and doses.
- Touch targets are at least 48 dp.

### 3.5 Typography (Flutter sp)

| Role | Size | Weight | Case |
| --- | --- | --- | --- |
| Panorama title | 96–120 | Light | lowercase; may clip off the right edge (decorative only) |
| Page title | 52–56 | Light | lowercase |
| Pivot header | 36–42 | Light | lowercase |
| Hero number (glucose) | 72–96 | Light | — |
| App name strip | 14–16 | SemiBold | UPPERCASE |
| List primary | 24–26 | SemiLight | lowercase labels; proper case for names |
| Body | 16–18 | Regular | sentence case |
| Caption / secondary | 13–14 | Regular | sentence case |

- Fonts: **Selawik** (Microsoft's open-source Segoe-style family, SIL OFL) for Latin script; **Noto Sans Telugu** and **Noto Sans Devanagari** for Telugu and Hindi.
- Everything must work at 200% system font scale. Clinical numbers, units, warnings and buttons never clip or truncate. Only the decorative panorama title may clip.
- Medicine names and doses keep their proper case (`Insulin Glargine 18 units`, not lowercased).

### 3.6 Colour

- Canvas: dark `#000000`, light `#FFFFFF`. The default follows the phone's setting; the user can override it. Subtle text is the foreground colour at 60%.
- **Brand accent:** pick one classic Metro accent. Each passes 4.5:1 with white text on the accent fill:
  - cobalt `#0050EF` (default) · indigo `#6A00FF` · violet `#AA00FF` · steel `#647687`
- **Never use red, pink/magenta, orange, amber, yellow or green as the brand accent.** Those colours are reserved for glucose status.
- On the black canvas these accents are too dark for small text. Use the accent as a *fill* (tiles, buttons) behind white text, or as a text colour only at 24 sp and above. Check every new colour pair with a contrast checker (WCAG AA).
- **Clinical status colours are fixed and never themed.** They follow the standard AGP report bands:

| Band | mg/dL | Colour |
| --- | --- | --- |
| very high | > 250 | orange |
| high | 181–250 | yellow |
| target | 70–180 | green |
| low | 54–69 | red |
| very low | < 54 | dark red |

- Colour is never the only signal. Always pair it with a word ("low") and/or an icon or shape.

### 3.7 Motion

- **Tilt**: on press, rotate the element toward the touch point (about 10°, perspective `Matrix4..setEntry(3, 2, 0.001)`) and scale to about 0.97. Spring back in about 150 ms.
- **Turnstile**: pages enter by rotating about their left edge on the Y axis (about −80° → 0°, 250–350 ms, ease-out) and leave the reverse way. List rows "feather" in with a 30–50 ms stagger.
- **Continuum**: the tapped item's title flies into the next page's title.
- **Panorama parallax** as described in §3.3.
- When the OS asks for reduced motion (`MediaQuery.disableAnimationsOf`), replace all of this with short fades.

### 3.8 Flutter building blocks (build once in `lib/ui/metro/`)

`MetroTheme` (ThemeData + `ThemeExtension<MetroTokens>` holding accent, subtle, margins, durations and status colours) · `Panorama` / `PanoramaSection` · `Pivot` · `MetroTile` / `LiveTile` · `TiltEffect` · `TurnstilePage` (a go\_router `CustomTransitionPage`) · `MetroAppBar` · `MetroListItem` · `JumpList` · `MetroMessageBox` · `MetroProgressDots` · `MetroToggle` · `GlucoseValue` (number + unit + status word + colour + trend).

Check every screen in dark and light, at 200% text, with a screen reader and with reduced motion. iOS swipe-back and Android predictive back must still work.

---

## 4. Data model (Supabase / Postgres)

Every patient-data table has these columns: `id uuid`, `patient_id`, `recorded_at timestamptz`, `entered_at timestamptz`, `device_tz text`, `source` (`manual | healthkit | health_connect | maker_api | upload | cgm_import | clinic`), `created_by` and `deleted_at` (soft delete). Every write is audited.

Data from devices and uploads also carries the provenance fields of the standard measurement structure (`docs/architecture.md` §3; clinical rules 13.2): source app and device, how it was obtained, original record id, link to the kept original, validation status, extraction confidence, duplicate status and confirmation status. Raw imported data is kept apart from processed values and derived metrics (13.3).

| Table | Key fields |
| --- | --- |
| `profiles` | role (`patient \| doctor \| caregiver \| admin`), name, phone, language |
| `patients` | dob, sex, height, diabetes\_type (`prediabetes \| t2dm \| t1dm \| gdm \| other`; proposed: `malnutrition_related`, 10.11), diagnosis\_year, complications (neuropathy, nephropathy, retinopathy, CAD, CKD stage), comorbidities (HTN, dyslipidaemia), smoking/alcohol, unit preference, pregnancy status with dates (clinical rules 7.22–7.23), older or high-risk target profile (4.9–4.11) |
| `care_links` | doctor\_id, patient\_id, status (`invited \| active \| revoked`), consent\_id, granted scopes |
| `patient_targets` | doctor-set glucose targets, alert thresholds and TIR targets; versioned with set\_by / set\_at |
| `glucose_readings` | value\_mg\_dl (numeric, canonical), method (`smbg \| cgm \| lab`), context (`fasting \| pre_breakfast \| post_breakfast_1h \| post_breakfast_2h \| pre_lunch \| post_lunch_1h \| post_lunch_2h \| pre_dinner \| post_dinner_1h \| post_dinner_2h \| bedtime \| night_3am \| random`), meal\_id |
| `cgm_points` | patient\_id, ts, value\_mg\_dl, device; partitioned by month |
| `meals` | meal\_type, items (food\_id, portion, carbs\_g, kcal, protein\_g, fat\_g, fibre\_g), photo\_path, estimate\_quality |
| `foods` | Indian food reference data (check the licence of any food-composition table before bundling it) |
| `activity` | typed entries only: workouts (type, minutes, intensity), daily steps, sleep hours. Device data goes in `measurements` |
| `medications` | generic name, class (biguanide, sulfonylurea, DPP-4i, SGLT2i, GLP-1 RA, TZD, insulin basal/bolus/premix, statin, ACEi/ARB, antiplatelet, neuropathic pain drugs…) |
| `prescriptions` | medication\_id, dose, unit, frequency, timing vs meals, start/stop, prescribed\_by |
| `medication_events` | prescription\_id, scheduled\_at, taken\_at, status (`taken \| late \| missed \| skipped`), dose\_taken |
| `insulin_doses` | product, units, kind (`basal \| bolus \| correction \| premix`), injection\_site |
| `hypo_events` | lowest value, symptoms, treatment, needed\_help (level 3), recovery reading |
| `symptoms` | neuropathy diary (numbness, tingling, burning, pain 0–10, worse at night, feet/hands); foot self-check (cuts, blisters, colour change, wound + photo); other symptoms (thirst, urination, blurred vision, fatigue) |
| `vitals` | weight, BP, waist, heart rate |
| `labs` | HbA1c, FPG, PPBG, fasting insulin, C-peptide, lipids, creatinine/eGFR, UACR, B12, TSH, LFT; uploaded report file |
| `reports` | period\_start, period\_end, kind (`preliminary_7d \| trend_14d \| response_28d \| comparative_56d \| longitudinal_84d`), pdf\_path, metrics json, rules\_version, generated\_at, reviewed\_by, reviewed\_at, doctor\_notes |
| `consents` | notice version, purposes, language, given\_at, withdrawn\_at |
| `audit_log` | actor, action, table, row id, at |

**Units:** store glucose in mg/dL. Show mmol/L as mg/dL ÷ 18.016 (1 decimal). Store HbA1c in %, and show mmol/mol as (% − 2.15) × 10.929.

**Validation:** accept glucose of 20–600 mg/dL (the meter range) and handle LO/HI. If a mg/dL user types a value below 35, ask "did you mean mmol/L?" before saving. Insulin is in whole or half units. **Decided:** there is no universal insulin dose limit (clinical rules 2.4); the app records the prescribed insulin and each dose taken, and never calculates or changes a dose. A logged dose that differs from the prescription asks the patient to check the entry (proposed, 2.5). Device and upload values outside the plausible ranges in 13.7 (proposed) are held for the patient to check, never deleted.

**Additions from the functionality spec:**

- `profiles` / `patients`: allergies, previous treatment history, weight over time (in `vitals`), diabetes duration.
- `prescription_uploads`: photo\_path, extracted lines (name, strength, dose, frequency, food instruction), extraction confidence, confirmed\_by, confirmed\_at. A `prescriptions` row created from it stays inactive (no reminders) until every line is confirmed. Doctor edits create a new version that the patient confirms.
- `labs`: keep the uploaded file, the extracted values and `confirmed_by` / `confirmed_at`. Unconfirmed values never feed charts or reports.
- `glucose_readings`: entry method (`typed | meter_photo | cgm_report`), plus the photo path when a meter or CGM image was used.
- `medication_events`: add `snoozed` to status, and keep the snooze time.
- `symptoms`: one-tap low-sugar, high-sugar and illness-day entries.
- `risk_assessments` (prevention module): questionnaire answers, score, BMI, next retest date. **On hold for the Indian Diabetes Risk Score:** don't reproduce the MDRF-IDRS scoring table anywhere until the Madras Diabetes Research Foundation gives permission (decided, clinical rules 11.4).
- `audit_log` records reads as well as writes: who viewed which patient's data, and when.

**Additions from the owner's framework** (design in `docs/architecture.md`):

- `measurement_types`: each type (for example steps, resting\_heart\_rate, sleep\_duration) with its canonical unit, plausible range (13.7) and definition. Types with different definitions, such as time asleep and time in bed, are never combined.
- `measurements`: wearable and lifestyle data with the standard fields: steps, distance, active minutes, exercise, heart rate, resting heart rate, HRV, sleep duration and stages, calories, workouts, sedentary time, weight and body composition.
- `raw_imports`: every uploaded file or synced payload, unchanged: storage path, file fingerprint (SHA-256), image fingerprint (perceptual hash), source, upload time, processing status and duplicate-check result. Never deleted automatically (14.6).
- `extractions`: the AI's reading of an upload: AI service, model version and instruction version; each value with its confidence class; the patient's corrections, kept as an audit trail (13.10).
- `device_connections`: platform or maker, data types granted, consent, last sync and sync position, status, disconnected\_at.
- `daily_summaries`: derived daily totals and the source each total came from; the same daily total is never counted twice (14.4; one primary source per day is proposed). Recomputed from the record, never edited by hand.
- `illness_episodes` and `ketone_readings`: sick days (7.8) and ketone results (7.20–7.21).
- `insights`: personal observations with their period, evidence counts and rules version (15.3–15.4).
- `cds_suggestions`: clinician-only decision-support suggestions (version 3; 16.3).

---

## 5. Clinical calculations

**`docs/clinical-rules.md` is the authority on clinical values.** This section summarises it. Where the two differ, `docs/clinical-rules.md` wins; rule numbers in brackets point to it.

Rules for all clinical maths:

- Write them as pure functions in one shared module (`app/lib/clinical/` in Dart, mirrored in `web/src/lib/clinical/` for the server). Each gets unit tests on known values and a code comment naming its rule number and source.
- Reports use the **server** results as the single source of truth. The app's copy is for display only.
- Thresholds come from `patient_targets` or the versioned rules config `config/clinical-rules.json`, never hard-coded in widgets. After changing the config or `docs/clinical-rules.md`, run `node config/check-clinical-rules.mjs`. The doctor signs off every value in `docs/clinical-rules.md` before release, and production never runs with a draft rules file.
- When there isn't enough data, show "not enough data", never a misleading number. **Data sufficiency (decided, 12.1):** 1 reading: the individual result; 2–6 readings: preliminary observations, no average; 7 or more: a preliminary average; 14 days: trend analysis; 28 days: monthly response report; 56 days: comparison of two periods. Always show the number of readings and the missing data (12.3).

**Glucose bands** (international consensus on time in range): very low < 54, low 54–69, target 70–180, high 181–250, very high > 250 mg/dL.

**CGM metrics** need at least 14 days of data and at least 70% active sensor data (decided, 5.1):

- mean glucose; SD; **CV = SD ÷ mean × 100** (target ≤ 36%)
- **GMI (%) = 3.31 + 0.02392 × mean glucose (mg/dL)**
- % of time in each band. Defaults for most adults: TIR > 70%; below 70 mg/dL < 4%; below 54 < 1%; above 180 < 25%; above 250 < 5%. Defaults for older or high-risk patients: TIR > 50%; below 70 < 1%; above 250 < 10% (decided: only for patients placed in that profile, never for everyone, 4.11; who goes in the profile is still open). The doctor can override any of these per patient.
- 24-hour profile: median and 5th/25th/75th/95th percentiles by time of day (AGP style).

**SMBG summary:** per time slot, give count, mean, min, max, % within the patient's target, and the number of readings below 70 and below 54.

**Reference categories.** Show these to the doctor as information. Never present them to the patient as a diagnosis.

- HbA1c: < 5.7% normal; 5.7–6.4% prediabetes range; ≥ 6.5% diabetes range
- FPG: 100–125 mg/dL prediabetes range (decided: ADA/RSSDI; WHO's impaired fasting glucose range is 110–125, 10.2); ≥ 126 diabetes range
- 2-hour OGTT: 140–199 mg/dL prediabetes range; ≥ 200 diabetes range

**Insulin resistance (doctor view):**

- HOMA-IR = fasting insulin (µU/mL) × FPG (mg/dL) ÷ 405
- TyG index = ln\[TG (mg/dL) × FPG (mg/dL) ÷ 2\]
- Show trends. Cut-offs vary by population, so the doctor sets them.

**Body measures (Asian Indian cut-offs):** BMI normal 18.5–22.9, overweight 23–24.9, obese ≥ 25 kg/m² (decided, 10.6). Waist ≥ 90 cm for men, ≥ 80 cm for women. For eGFR, use the lab's reported value; don't compute it.

**Adherence** = (taken + late within the window) ÷ scheduled × 100, per drug and overall. The default late window is ±2 hours; the doctor can change it.

**Lifestyle:** weekly moderate-activity minutes against a 150-minute target; daily steps; % weight change from baseline against the doctor's goal (commonly 5–7% for prediabetes). Post-meal rise = the 1-hour or 2-hour post-meal reading minus the pre-meal reading (11.3).

### 5.1 Default glucose targets (ADA, most non-pregnant adults; clinical rules section 4 marks which are decided)

| Measure | Default goal |
| --- | --- |
| Before meals (and fasting) | 80–130 mg/dL (decided; fasting using this target is proposed, 3.6) |
| Peak after meals (1–2 h) | below 180 mg/dL (decided) |
| HbA1c | below 7% |
| CGM time in range 70–180 | above 70% (the 70–180 range is decided) |
| CGM time below 70 | below 4% |

The doctor overrides any of these per patient in `patient_targets`.

A single reading is judged against the target for its context (decided, 3.6). Bedtime, 3 am and random readings are judged against 70–180 until the doctor sets a target (proposed, 3.7). People without diagnosed diabetes get a separate screening interpretation, never these targets (decided, 3.9 and 11.9).

### 5.2 Glucose checking schedule (proposed defaults)

| Patient group | When to check | How often |
| --- | --- | --- |
| Diet or tablets, stable | Fasting, plus 2 h after one main meal (rotate meals) | 2–3 days a week |
| New or changed medicine | Fasting daily, plus 2 h after one meal | daily for 2 weeks |
| Before a review visit | Before and 2 h after all 3 meals, plus bedtime | 3 days |
| Basal insulin | Fasting daily; 3 am if a low is suspected | daily |
| Mealtime or premix insulin | Before meals and bedtime; some 2-hour checks | every day |
| CGM users | Automatic; review a 14-day report | continuous |

Default reminder times, editable by the patient: fasting 07:00, before lunch 13:00, before dinner 19:30, bedtime 22:00.

After-meal checks: 1-hour and 2-hour readings are both captured (decided). The default reminder is at 2 hours, and the doctor can add a 1-hour reminder for a patient (proposed, 9.8).

### 5.3 Medicine and food timing (defaults for reminders)

| Medicine | Usual timing |
| --- | --- |
| Metformin | with or after food |
| Glimepiride, gliclazide MR | with breakfast or the first main meal |
| Glipizide | about 30 min before food |
| Repaglinide | 0–30 min before meals; skip if the meal is skipped |
| Acarbose, voglibose | with the first bite |
| DPP-4 inhibitors, pioglitazone | with or without food |
| SGLT2 inhibitors | usually morning; canagliflozin before the first meal |
| Oral semaglutide | empty stomach, small sip of water, at least 30 min before food |
| Regular or human premix insulin | about 30 min before food |
| Rapid or premix analogue insulin | 0–15 min before food |
| Basal insulin | same time each day |

The doctor's written prescription always overrides these defaults. Check brand labels, especially for combination tablets.

### 5.4 Prevention module (people without diabetes)

| Test | Normal | Prediabetes range | Diabetes range |
| --- | --- | --- | --- |
| Fasting glucose (mg/dL) | below 100 | 100–125 | 126 or more |
| 2-hour 75 g OGTT (mg/dL) | below 140 | 140–199 | 200 or more |
| HbA1c | below 5.7% | 5.7–6.4% | 6.5% or more |

- Risk questionnaire: **on hold.** Don't reproduce the MDRF-IDRS (Indian Diabetes Risk Score) scoring table until licensing and permission are clarified (decided, 11.4). Asian BMI cut-off (overweight from 23 kg/m²).
- Goals shown: at least 150 minutes of activity a week; 5–7% weight loss if overweight.
- Annual retest reminders. A result in the diabetes range without clear symptoms is shown as "needs a confirmation test", never as a diagnosis.
- Home glucometer readings never diagnose diabetes. People without diagnosed diabetes get a separate screening interpretation (decided, 11.9; wording proposed in 11.10).
- CGM is never used to diagnose diabetes or prediabetes.
- Every piece of advice shows its guideline source. **Clinical references (decided):** ADA Standards of Care 2026, RSSDI, WHO and applicable Indian national recommendations; where they differ, `docs/clinical-rules.md` names the chosen value and the difference. A named doctor reviews it every year, including against each new ADA edition. ADA Standards of Care 2027 came out on 14 December 2026; adopting it is proposed (clinical rules question 23), and until the owner decides, 2026 stays the reference.

### 5.5 Personal response analysis (personalisation engine)

Decided in the owner's framework (clinical rules section 15). Design: `docs/architecture.md` §7.

- Purpose: how each person's glucose responds to diet and meal composition, medicines and their timing, activity, weight, sleep and daily routine, over 4, 8 and 12 weeks.
- Compare like with like: similar meals, similar measurement times.
- Describe associations, never causes: "generally lower on days when you walked after lunch", "changed during the same period".
- Minimum evidence: at least 5 comparable occasions in each group, with the counts shown (proposed, 15.4).
- Uses confirmed data only. Never suggests a dose change, stopping a medicine or a diagnosis. Wording comes from `docs/clinical-content/`, approved by the doctor.
- Three separate layers (decided, 16.2): the clinical rules engine (thresholds, targets, safety protocols), the personalisation engine (individual trends and lifestyle responses) and the clinical decision-support engine (suggestions that need clinician oversight). Proposed: decision-support suggestions are shown to clinicians only (16.3) and come in version 3.

### 5.6 Guideline watch (keeping the rules current)

Proposed in clinical rules section 18; design in `docs/architecture.md` §11; step-by-step in `docs/guideline-watch/README.md`.

- **Automatic checking, never automatic changing.** A monthly check (plus extra ADA checks in December and January) reads the sources listed in `config/clinical-rules.json` (`guideline_sources`) and writes a dated report in `docs/guideline-watch/`, even when nothing changed.
- A change that affects a rule becomes a draft pull request marked "needs doctor sign-off". The change is marked **[new]** in `docs/clinical-rules.md`, its config entries are `proposed`, and a question is added in section 17. **Decided** rules get a note next to them, never an edit. Nothing merges without the doctor.
- Urgent safety notices (a withdrawn medicine, a regulator's drug-safety warning about a medicine in the app's list, a change to a section 7 workflow) go to the doctor within 1 working day.
- Details taken from a summary or news report are marked *to verify* until checked against the guideline's full text. A source the check can't reach is "manual check needed", never "unchanged".
- `node config/check-clinical-rules.mjs` fails if `auto_apply` isn't `false`, and warns when a source is overdue for a check.

---

## 6. Safety guardrails (non-negotiable)

1. **No dose advice.** The app shows the doctor's written plan. It never calculates or suggests a new dose. Any dose-calculating feature is a regulated medical-device function (§8), and Apple accepts drug-dosage calculators only from approved entities or with regulator approval.
2. **Low glucose flow** (below 70 mg/dL, or the doctor's threshold):
   - Immediately open a full-screen message box with the "15–15" steps (decided, clinical rules 7.2): 15 g of fast-acting glucose or carbohydrate, recheck in 15 minutes, repeat if still below 70. Include a recheck timer and log the event.
   - Once above 70, suggest a snack only if the next meal is more than 1 hour away; no automatic snack advice after every low (decided, 7.13). Still below 70 after 3 rounds: the severe-low steps (proposed, 7.14).
   - Below 54 mg/dL, or with signs of a severe low, use urgent wording. If the person is unconscious or can't swallow safely, give nothing by mouth; use glucagon if it is prescribed and someone trained is present; call emergency services (112 / 108).
   - Show an emergency call button.
3. **High glucose** (decided workflow, clinical rules 7.7): one high reading is recorded and shown in context; two or more separate highs raise an initial pattern flag; highs persisting over 3–7 days raise a trend alert and a flag for clinician review. These are app workflow thresholds, not diagnostic criteria. Persistent highs are never ignored because there are no symptoms. Symptoms come in two groups (decided, 7.15–7.16): clinical review (polyuria, polydipsia, unexplained weight loss, fatigue, blurred vision, dehydration) and emergency (vomiting, abdominal pain, drowsiness, abnormal breathing, confusion). The exact definitions of "high", "separate" and "persisting" are proposed in 7.18, and who sees a flag in 7.19.
4. **Sick days** (decided, 7.8): fever, infection, vomiting, diarrhoea, dehydration or eating less start the sick-day steps and show the doctor's written sick-day plan for that patient. Patients with type 1 diabetes, insulin deficiency or on an SGLT2 inhibitor are prioritised and prompted to check ketones when indicated (when and the result bands: proposed, 7.20–7.21). The app never stops basal insulin and never changes any medicine on its own.
5. **Pregnancy** (decided, 7.22): excluded from the standard pathway. Until the clinician-supervised pregnancy pathway exists, the app behaves as proposed in 7.23: standard targets, flags and observations off; low-glucose screen and emergency text on.
6. **Not an alarm system.** CGM data imported through HealthKit or Health Connect can arrive hours late. Never use it for real-time low alerts, and say so during onboarding.
7. **Patient-facing medical text** (low-glucose steps, warnings, education) has an owner (the doctor), a version and a review date, stored in `docs/clinical-content/`. Claude drafts; the doctor approves.
8. **Disclaimers:** onboarding and the about screen remind users to consult their doctor before medical decisions and say the app isn't for emergencies.
9. **Lock-screen privacy:** reminders are generic by default ("time for your evening medicine"). Showing drug names on the lock screen is opt-in.
10. **No silent data loss:** sync conflicts keep both versions, and failed syncs stay visible until they are resolved.
11. **Reports flag; they don't prescribe.** See the wording rules in §7.

**Additional guardrails from the functionality spec (thresholds need doctor sign-off):**

- **AI-read data is never used until a human confirms it.** That covers prescription lines (no reminders start), lab values (no charts or reports), meter or CGM photo readings, and health-app screenshots and files (clinical rules 7.10, 13.10).
- **High-glucose alert defaults** (7.5–7.6): above 250 mg/dL with a clinical-review symptom, or any reading above 300, prompts the patient to contact the clinic the same day. Above 250 with an emergency symptom, the instruction is to go to emergency. Emergency symptoms with a reading of 250 or below are proposed in 7.17 (ketoacidosis can occur with near-normal glucose, especially on SGLT2 inhibitors).
- **Severe low wording:** below 54 mg/dL, or with confusion or fainting, the instruction is emergency help, and nothing by mouth if the person can't swallow safely.
- Emergency text and the clinic's contact are visible on every alert screen.
- **Say who responds.** The app isn't an emergency service. Onboarding and every alert state clearly who (if anyone) sees an alert and when. Clinic alerts are a v3 feature and need an agreed response process before they ship.
- Use made-up patient data only until security and consent are in place.

**Never (decided, owner's framework; clinical rules 16.1):** diagnose diabetes from home glucometer readings alone; change medication automatically; calculate insulin adjustments; recommend stopping a medicine; ignore persistent high glucose because there are no symptoms; describe short-term improvement as remission; treat AI-read or wearable data as verified clinical measurements without validation. Wearable estimates (calories, HRV, sleep stages) are shown with their source and never treated as clinical measurements (13.4).

---

## 7. Reports: the core deliverable

**Report periods (decided, clinical rules 12.5):** 7-day preliminary observations, 14-day trend report, 28-day personalised response report, 56-day comparative report and 84-day longitudinal report. Each needs the data in 12.1; with less, it says "not enough data". A Vercel cron job (`/api/reports/generate`) creates each one after its period ends. It stores the PDF in Supabase Storage and the metrics JSON in `reports`, then notifies the doctor. The patient sees the report after the doctor marks it reviewed (each doctor can change this setting).

The doctor can also request a report at any time. Each report opens with a **one-page summary**: the individual pattern summary, averages for the period, the medicine timeline over the glucose chart, adherence, and spikes and lows. The full sections below follow it.

Every report includes what clinical rules 12.6 lists (decided): average glucose; fasting and after-meal averages separately; number of readings; observation period; missing data; comparison with clinical targets; medicine and lifestyle changes; activity and sleep summaries; weight trend; improvement or deterioration (compared as in 12.7, proposed); data source and quality; and recommendations for clinician review. Short-term improvement is never described as remission (12.8).

**Doctor report sections**

1. Header: patient, period, diabetes type, complications, current medicines as recorded, and data sufficiency (days with data, CGM wear %, number of readings, missing data, and each data source with its quality).
2. Glucose. CGM users get an AGP-style page: stacked TIR bar with the five bands, 24-hour percentile curve, daily mini-profiles, GMI, CV and mean. SMBG users get the time-slot table and trend.
3. Lows: count by level (1: 54–69; 2: below 54; 3: needed help), time-of-day pattern, and nearby insulin/sulfonylurea doses and exercise.
4. Medicines: adherence per drug, missed-dose patterns (e.g. evening doses), insulin totals (basal, bolus, per day) and injection-site rotation.
5. Diet: meals logged per day, average carbs, late-night eating and average post-meal rise per meal (1 hour and 2 hours).
6. Activity and sleep: steps per day and active minutes per week against 150; sleep, resting heart rate and HRV where a device provides them, each with its source (13.4).
7. Weight, BP and waist trends; a labs table with dates (HbA1c, lipids, renal, B12; HOMA-IR and TyG where the data exists).
8. Symptoms and sick days: neuropathy pain trend, new symptoms, sick-day episodes and ketone results, foot-check flags with photos.
9. Personal observations: how this patient's glucose responded to meals, activity, sleep and medicine timing, with evidence counts (§5.5; clinical rules section 15). Associations, never causes.
10. **For review** box: rule-based observations such as "3 readings below 54 mg/dL, all between 2 and 4 am", "evening metformin taken on 61% of days" or "no readings for 9 days". Write them as observations, never as diagnoses or dose recommendations. Every rule lives in the versioned rules config. Pattern flags and trend alerts from repeated highs (7.7) appear here.
11. Doctor's notes, plan and next review date.

**Patient version:** plain language in the patient's chosen language, big numbers, what went well, and what the doctor asked them to focus on. No raw percentile charts unless the doctor turns them on.

---

## 8. Privacy, security and regulation

Re-check these at the start of each phase, because the rules change.

**India: DPDP Act 2023 and DPDP Rules 2025** (notified November 2025; obligations phase in over 18 months, most by May 2027):

- Give a clear, itemised consent notice in plain English and in the patient's language. Keep purposes separate: care, reminders, reports, and research (research is opt-in only).
- Withdrawing consent must be as easy as giving it. Support requests to access, correct and erase data. Name a grievance contact and have a breach-response plan.
- Keep v1 adults-only unless verifiable parental consent is built for under-18s.
- Connecting a health platform or device needs its own consent that lists the data types. Ask only for the permissions needed; the patient can disconnect devices and manage permissions at any time. Uploaded third-party screenshots are never used for unrelated purposes without consent (clinical rules 13.11).

**India: CDSCO guidance on medical device software** (final, 2026, under MDR 2017):

- General-wellness and plain data-management software are outside it. Software with a medical purpose, such as monitoring or analysing a condition or calculating doses, is medical device software. It is classed A–D by how serious the condition is and how much the output drives care decisions.
- Write `docs/intended-use.md` early and keep v1 to data capture plus clinician reporting. Have a regulatory consultant confirm the classification before public launch. Add dose features only after that path is clear.
- The personalisation engine (personal observations) and the clinical decision-support engine analyse a condition, so they can raise the classification. Get the consultant's view on both before they ship. Decision support is planned for version 3, shown to clinicians only (proposed, clinical rules 16.3).

**Apple App Store:**

- Medical apps get closer review. The app must remind users to check with a doctor, and the submission should link any regulatory clearance.
- Drug-dosage calculators are accepted only from approved entities or with regulator approval.
- Health data is never used for advertising or data mining, and isn't stored in iCloud.

**Google Play:**

- Complete the Health apps declaration and the Data safety form in Play Console.
- Link the privacy policy in the console and inside the app.
- Request and declare only the Health Connect data types the app actually uses.
- Show a medical disclaimer in the app.

**In-app consultations or e-prescriptions:** if these are ever added, follow the current NMC telemedicine practice guidelines first.

**Security checklist**

- RLS is on for every table, with pgTAP tests in the same migration:
  - patients see only their own rows;
  - doctors see rows only for patients with an *active, consented* `care_links` row;
  - caregivers get read-only access to the scopes they were granted;
  - admins don't browse clinical data by default.
- Storage buckets are private and use short-lived signed URLs.
- Doctor accounts use MFA, and the portal times out sessions.
- No PHI in logs, crash reports, analytics events or push payloads.
- Prod has backups with point-in-time recovery, and restores have been tested.
- Secrets live only in Vercel or GitHub encrypted environment variables.

**Launch steps (from the functionality spec; check current prices and rules before acting):**

- Take regulatory advice on CDSCO medical-device rules before any real patient uses the app.
- Google Play needs an organisation account for health apps. Getting a D-U-N-S number can take up to 30 days, so start early. The Apple Developer Program was US$99 a year when the spec was written.
- Any AI service that reads prescriptions or lab reports receives health data. It needs a DPDP-compliant processing agreement and, where possible, processing in India. Get the owner's approval of the vendor before sending it any real patient data. Requirements for that service: `docs/architecture.md` §5.
- Each maker API (Fitbit, Garmin, WHOOP, Oura, Samsung and others) has its own registration or approval, terms and data-processing agreement. Check the current terms before building one; don't assume a maker offers an open API.
- Pilot with 20–30 consenting patients for 3 months before public release. Get ethics committee approval if the results will be published.

---

## 9. Build order

This follows the release plan in the functionality spec. Items marked *(skill)* come from the earlier plan in this skill. Items marked *(framework)* come from the owner's clinical rules and personalisation framework (16 December 2026); Claude proposed which version each goes in, and the owner can move them.

**Version 1: test build**\
Auth (phone OTP or email) and consent → patient profile, with pregnancy status and target profile → doctor linking *(skill)* → the standard data structure and the upload pipeline: original kept, fingerprints, validation, duplicate checks, review screen *(framework)* → prescription photo with line-by-line confirmation → medicine reminders (taken / skipped / snooze) and the dose log, with the prescribed insulin record → glucose log (typed and meter photo; fasting, before-meal, 1-hour and 2-hour after-meal slots; "I started eating" timer) → simple meal and activity notes, sleep hours, weight and waist *(framework)* → one-tap symptoms and sick days → lab upload (photo or PDF) → low-glucose, high-glucose, sick-day and pregnancy-exclusion flows → reports: 7, 14 and 28 days *(framework)* → doctor portal: patient list, review list, report view, notes, targets *(skill)*.

**Version 2**\
AI reading of CGM charts, lab reports and health-app screenshots and exports, still confirmed by the patient → Apple Health / Health Connect sync of activity (steps, distance, active minutes, workouts), heart rate, resting heart rate, HRV, sleep and weight *(framework)*, and CGM import with AGP charts *(skill)* → personalisation engine and weekly patient insights *(framework)* → 56- and 84-day reports *(framework)* → doctor dashboard for many patients → prevention (prediabetes) module → Indian food and medicine databases *(framework)* → neuropathy diary and foot photos, Telugu, Hindi and other regional languages, home-screen widgets *(skill)*.

**Version 3**\
Direct CGM connections where the maker gives access → maker APIs (Fitbit, Garmin, WHOOP, Oura, Samsung), one at a time after registration and agreements *(framework)* → alerts to the clinic, with an agreed response process → clinical decision-support engine, clinician-only, after the regulatory review *(framework)* → deeper analytics → caregiver access and ABDM/ABHA linking *(skill)* → any dose-related feature, only after the regulatory path in §8 is clear.

Work one feature at a time, and save it to GitHub after each feature.

---

## 10. Repo and release workflow (GitHub → build → release)

If the initial setup already uses a different layout, keep it. Otherwise aim for:

```
app/        Flutter app (lib/ui/metro, lib/clinical, lib/features/<feature>)
supabase/   migrations/, policies + pgTAP tests, seed (fake data only)
web/        Vercel: doctor portal, api/ routes, cron, src/lib/clinical
config/     clinical-rules.json (machine copy of the clinical rules) and its check script
docs/       clinical-rules.md, architecture.md, guideline-watch/, clinical-content/, intended-use.md, privacy-notice.md
```

- Change the schema only through Supabase CLI migrations. No hand edits on prod.
- Change `docs/clinical-rules.md` and `config/clinical-rules.json` together, raise the version in both, and run `node config/check-clinical-rules.mjs`.
- PRs need review, and `main` is always releasable.
- CI (GitHub Actions) runs `flutter analyze`, then `flutter test` (the clinical maths tests must pass), then the RLS tests. It then builds the Android AAB and the iOS build and uploads them to Play internal testing and TestFlight (via fastlane or Codemagic).
- Release notes list clinical-rule changes separately so the doctor can sign them off.
- Store accounts: Apple Developer Program (annual fee) and Google Play Console (one-time fee). Register them under the clinic or company that will be legally responsible for the app.

---

## 11. How to work on this project (for Claude)

For every task:

1. Find the section above that applies and follow it. If the repo already does it differently, ask which one wins.
2. **Clinical logic:** write the formula and its tests first, cite its rule number in `docs/clinical-rules.md` and its source in a comment, read every value from `config/clinical-rules.json` or `patient_targets` (never a number typed into the code), and mark the PR "needs doctor sign-off". A value marked **[new]** or not yet approved is still a proposal: build with it only in test builds, and say so.
3. **New table:** add its RLS policies and tests in the same migration.
4. **New screen:** pick the Metro pattern (panorama, pivot, list or tiles) and build it from `lib/ui/metro/`. Check dark and light, 200% text, screen reader and reduced motion.
5. **Device data, uploads, AI reading, duplicate checks, personal observations or reports:** read `docs/architecture.md` first, and follow clinical rules sections 12–16.
   **Guideline check or update:** follow `docs/guideline-watch/README.md`. Propose; never change a clinical value yourself.
6. **Never add** dose calculators, treatment advice, ad or analytics SDKs that see health data, patient data outside Supabase, real patient data in dev, or a path that lets AI-read or wearable data into the record without validation (and, for uploads, the review screen).
7. **Unsure about medicine?** Ask the doctor. **Unsure about a policy, package or price?** Look it up; don't rely on memory.

### Definition of done

- [ ] Works offline and syncs without data loss
- [ ] RLS tested as patient, linked doctor, unlinked doctor and caregiver
- [ ] Clinical numbers tested, read from the rules config and traceable to a rule number in `docs/clinical-rules.md`
- [ ] Data from devices and uploads passes validation and duplicate checks (uploads also the review screen) before it reaches the record; the original is kept
- [ ] Uses Metro design tokens; no hard-coded colours or sizes
- [ ] Status shown with words as well as colour; contrast meets AA; works at 200% text
- [ ] No PHI in logs, notifications or analytics
- [ ] Patient-facing medical text approved by the doctor

---

## 12. Current technical setup (as built, 16 December 2026)

Check these against the repo and dashboards before relying on them; they change.

**Repository:** `DR-NSSV-HEALTH/HEAL-THE-I` on GitHub. It is **public** for now; make it private before any real patient data exists. The only branch, `claude/loving-knuth-nmhosn`, is the default and the Vercel production branch. There is no `main` yet.

| Path | What it is |
|---|---|
| `app/` | Flutter app (package `heal_the_di`, bundle/application id `com.healthedi.heal_the_di`, display name "HEAL THE D I"). Start page only: calls the backend health check. |
| `web/` | Next.js backend and doctor portal (Vercel project `heal-the-i-web`). |
| `supabase/` | Supabase CLI config (`config.jsonc`). No migrations yet. |
| `.github/workflows/mobile-build.yml` | Builds the APK and the iOS build, publishes a GitHub Release. |
| `docs/clinical-rules.md` | The clinical rules, draft v0.3 (not approved): owner's decisions marked **Decided**, proposals marked **[new]**, open questions in section 17, guideline watch in section 18. |
| `config/clinical-rules.json` | Machine copy of the clinical rules (version 0.3.0, status draft). Each entry names its rule numbers and is `proposed`, `decided` or `approved`. `guideline_sources` lists the guidelines watched, with the edition in use and the last check date. |
| `docs/guideline-watch/` | How a guideline check is run (`README.md`), and one dated report per check. The first check is `2026-12-16.md`. |
| `config/check-clinical-rules.mjs` | `node config/check-clinical-rules.mjs` (from the repo root) checks that the config and the document agree, fails if guideline changes are set to apply automatically, and warns about overdue guideline checks. Not in CI yet. |
| `docs/architecture.md` | Design for the data pipeline, devices, AI reading, duplicate checks, the three engines and reports. Nothing in it is built yet. |
| `.claude/skills/diabetes-monitoring-app/SKILL.md` | This skill. `CLAUDE.md` tells every session to load it. |

**Versions in use:** Flutter 3.50.3 stable (Dart 3.14.3; the template imports `package:material_ui/material_ui.dart`), Android Gradle 9.5 with Java 17, iOS deployment target 15.0. Next.js 16.5.2, React 19.3, Tailwind 4, `@supabase/supabase-js` 2.120, `@supabase/ssr` 0.12, `@vercel/blob` 2.9, Supabase CLI 3.6. Next.js 16 renamed middleware to `proxy.ts`, and `cacheComponents` is on: read `web/node_modules/next/dist/docs/` before writing Next.js code.

**Backend (`web/`)**
- `src/lib/supabase/server.ts`: server client with the user's session (anon key, RLS authorizes).
- `src/lib/supabase/admin.ts`: service-role client, server-only, for trusted jobs.
- `src/proxy.ts`: refreshes the Supabase session cookie; skips `/api/health` and static files.
- `GET /api/health`: returns `status`, `region`, `supabaseConfigured`, `serviceRoleConfigured`. No secrets, no PHI.
- `vercel.json`: `regions: ["bom1"]`. No cron yet.

**Mobile app (`app/`)**
- `lib/config.dart`: `API_BASE_URL` from `--dart-define`, default `https://heal-the-i-web.vercel.app`.
- `lib/backend.dart`: `checkBackend()` calls `/api/health`.
- Android main manifest has the `INTERNET` permission.
- The app talks to the Next.js backend. Supabase isn't added to the app yet.

**Vercel:** team DR-NSSV (`dr-nssv`), Hobby plan (non-commercial use; move to Pro before launch). Project `heal-the-i-web`, root directory `web`, framework Next.js, functions in `bom1` (Mumbai). Production URL: https://heal-the-i-web.vercel.app. Every push to the production branch deploys.

**Supabase (dev):** database `heal-the-i-dev`, created through the Vercel Marketplace on the Free plan, region Mumbai (`ap-south-1`). It's connected to `heal-the-i-web` for Production and Preview (not Development, which keeps the keys marked Sensitive). This is the **dev** project; staging and prod projects don't exist yet. Use made-up data only.

**Blob:** store `heal-the-i-public-assets`, public, region `bom1`, connected to `heal-the-i-web` (all environments). Public, non-patient assets only. Its key is "readable" in Vercel; recreate it as Sensitive before launch.

**Environment variable names** (values live only in Vercel; never commit or paste them):
- Used by the app code: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `BLOB_READ_WRITE_TOKEN`.
- Also added by the Supabase integration: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWT_SECRET`, `SUPABASE_PROJECT_REF`, and the `POSTGRES_*` connection variables.
- Local development: copy `web/.env.example` to `web/.env.local` (git-ignored) and fill it from the Supabase dashboard. `vercel env pull` won't fetch the Sensitive keys.

**Mobile build workflow** (`mobile-build.yml`): runs on pushes that touch `app/**` or the workflow, on pull requests, and on manual dispatch.
1. `test`: `flutter analyze` and `flutter test` (Ubuntu).
2. `android`: `flutter build apk --release`, signed with the **debug key** (fine for testing, not for the Play Store).
3. `ios`: `flutter build ios --release --no-codesign` on macOS, packaged as an **unsigned** IPA. It can't be installed on an iPhone until Apple signing and TestFlight are set up.
4. `release` (not on pull requests): publishes a pre-release `build-<run number>` with both files under GitHub Releases.

**Open items before real patients**
- Rotate the Supabase secret key, JWT secret, service-role key and database password: they were pasted into a chat on 16 December 2026.
- Make the GitHub repo private.
- Create staging and prod Supabase projects (Mumbai), with prod on a paid plan with backups and point-in-time recovery.
- Android release signing (upload keystore in GitHub encrypted secrets) and Apple signing (Apple Developer Program, certificates, TestFlight).
- Vercel Pro plan; Blob key as Sensitive.
- Pick the final bundle/application id under the clinic or company that will own the store listings.
- The owner's sign-off of clinical rules v1.0 (the questions in `docs/clinical-rules.md` section 17).
- Read the full ADA Standards of Care 2027 text (diabetesjournals.org couldn't be reached from the cloud session) to confirm the details marked *to verify* in the clinical rules, then the owner decides on question 23.
- Set up the monthly guideline check as a scheduled task, once the owner approves the process (clinical rules 18.1–18.9).
- Choose the AI service that reads uploads. The owner approves it; it needs a DPDP-compliant agreement, no training on our data, minimal retention and processing in India where possible (`docs/architecture.md` §5).
- Licences and permissions: MDRF for the Indian Diabetes Risk Score; the food-composition table (for example NIN-ICMR's Indian Food Composition Tables); a medicine database with Indian brand names.
- Maker API registrations (Fitbit, Garmin, WHOOP, Oura, Samsung), one at a time, before version 3.
- The IDRS scoring table was in the v0.1 clinical rules (commit `9285bd6`). It is removed from the current file but still in the public git history. Making the repo private hides it; removing it from the history needs a history rewrite, which is a developer job.
