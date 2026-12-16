# Clinical rules: HEAL THE D I

**Status: DRAFT v0.1, not approved.** No feature may use these values until the clinical owner approves them.
Drafted 16 December 2026.

**What this is.** Every medical number and rule the app and the doctor reports will use, in one place. Each has a number (for example 4.1), so the code can point back to it, and a source to check.

**How to review.** Approve each line, or give a new value. A reply like "Approve all except 4.1: 80–140" is enough. Section 12 lists the questions the project documents don't answer yet. Values marked *per patient* are defaults that the doctor can change for each patient.

**After approval.** This file becomes v1.0. The values go into the app's rules settings, and every report records which version it used. Any later change needs a new approval and a new version number, like a revised hospital protocol.

Drafted by Claude from the project skill (`.claude/skills/diabetes-monitoring-app/SKILL.md`) and the functionality spec. Sources are named so they can be checked against the current guideline editions (the spec names ADA Standards of Care 2027, with RSSDI and ICMR guidance for India). Lines marked **[added]** are not in the project documents yet; they are suggestions for your decision.

---

## 1. Units and conversions

| # | Rule | Proposed value | Source |
|---|---|---|---|
| 1.1 | Glucose is stored in | mg/dL, always | Project skill |
| 1.2 | Display unit | mg/dL by default; the patient can switch to mmol/L | Project skill |
| 1.3 | mg/dL to mmol/L | divide by 18.016; show 1 decimal | Molar mass of glucose (180.16 g/mol) |
| 1.4 | HbA1c % to mmol/mol | (% − 2.15) × 10.929 | IFCC–NGSP master equation |

## 2. Checks when a value is typed in

| # | Rule | Proposed value | Source |
|---|---|---|---|
| 2.1 | Glucose values accepted | 20–600 mg/dL; meter "LO" and "HI" saved as below or above that range | Project skill (usual meter range) |
| 2.2 | Possible unit mistake | a mg/dL user who types a value below 35 is asked "Did you mean mmol/L?" before saving | Project skill |
| 2.3 | Insulin dose steps | whole or half units only | Project skill |
| 2.4 | Insulin dose upper limit | set by the doctor for each patient; no default | Project skill, *per patient* (see Q6) |

## 3. Glucose status bands

Every reading is shown with a word and a colour, never colour alone. Colours are fixed for all patients.

| # | Band | mg/dL | Word | Colour | Source |
|---|---|---|---|---|---|
| 3.1 | Very high | above 250 | very high | orange | International Consensus on Time in Range (Battelino et al., *Diabetes Care* 2019;42:1593) |
| 3.2 | High | 181–250 | high | yellow | same |
| 3.3 | Target | 70–180 | in range | green | same |
| 3.4 | Low | 54–69 | low | red | same |
| 3.5 | Very low | below 54 | very low | dark red | same |

## 4. Default targets for most non-pregnant adults (*per patient*)

| # | Measure | Proposed goal | Source |
|---|---|---|---|
| 4.1 | Before meals | 80–130 mg/dL | ADA Standards of Care, glycemic goals |
| 4.2 | Peak after meals (1–2 h after starting the meal) | below 180 mg/dL | ADA |
| 4.3 | HbA1c | below 7% | ADA |
| 4.4 | CGM time in range (70–180) | above 70% | Battelino 2019 |
| 4.5 | CGM time below 70 | below 4% | Battelino 2019 |
| 4.6 | CGM time below 54 | below 1% | Battelino 2019 |
| 4.7 | CGM time above 180 | below 25% | Battelino 2019 |
| 4.8 | CGM time above 250 | below 5% | Battelino 2019 |
| 4.9 | Older or high-risk adults: time in range | above 50% | Battelino 2019 |
| 4.10 | Older or high-risk adults: time below 70 | below 1% | Battelino 2019 |
| 4.11 | Older or high-risk adults: time above 250 | below 10% **[added]** | Battelino 2019 |
| 4.12 | Glucose variability (CV) | 36% or less | International consensus on CGM use (Danne et al., *Diabetes Care* 2017;40:1631) |

Who counts as "older or high-risk" is still open (Q10).

## 5. CGM calculations for doctor reports

| # | Rule | Proposed value | Source |
|---|---|---|---|
| 5.1 | Minimum data | at least 14 days and at least 70% sensor wear; otherwise the report says "not enough data" | Battelino 2019 |
| 5.2 | Coefficient of variation (CV) | SD ÷ mean × 100 | Danne 2017 |
| 5.3 | Glucose management indicator (GMI) | 3.31 + 0.02392 × mean glucose (mg/dL), in % | Bergenstal et al., *Diabetes Care* 2018;41:2275 |
| 5.4 | Time in each band | % of readings in each band of section 3 | Battelino 2019 |
| 5.5 | 24-hour profile (AGP) | median with 5th, 25th, 75th and 95th percentiles by time of day | Battelino 2019 |

## 6. Finger-prick (SMBG) summary

| # | Rule | Proposed value | Source |
|---|---|---|---|
| 6.1 | Time slots | fasting; before and 2 h after breakfast, lunch and dinner; bedtime; 3 am; random | Project skill |
| 6.2 | Per slot | number of readings, average, lowest, highest, % within the patient's target, number below 70 and below 54 | Project skill |
| 6.3 | Too few readings | "not enough data" instead of an average; minimum number still open (Q7) | Project skill |

## 7. Low and high glucose: what the app does

The exact patient-facing wording of these screens will be drafted separately (in `docs/clinical-content/`) for your approval.

| # | Rule | Proposed value | Source |
|---|---|---|---|
| 7.1 | Low glucose screen opens | reading below 70 mg/dL, or the patient's own threshold (*per patient*) | ADA; project skill |
| 7.2 | Low glucose steps ("15–15 rule") | 15 g of fast-acting carbohydrate, recheck after 15 minutes, repeat if still below 70; recheck timer on screen; event logged | Functionality spec; ADA (ADA's professional standard says 15–20 g) |
| 7.3 | Severe low | below 54, or confusion or fainting: urgent wording; nothing by mouth if the person is unconscious or can't swallow safely; glucagon if prescribed and a trained person is present; call 112 or 108; emergency call button on screen | Project skill; functionality spec |
| 7.4 | Low levels in reports | level 1: 54–69; level 2: below 54; level 3: needed help from another person | ADA; International Hypoglycaemia Study Group (*Diabetes Care* 2017;40:155) |
| 7.5 | High glucose: contact the clinic the same day | above 250 with symptoms, or any reading above 300 | Functionality spec (which symptoms: Q3) |
| 7.6 | High glucose: go to emergency | high reading with vomiting, abdominal pain, breathlessness, drowsiness or confusion | Functionality spec; project skill |
| 7.7 | Repeated highs | prompt to contact the doctor when readings stay above the doctor's threshold | Project skill (how many, how long: Q4) |
| 7.8 | Ketone check prompt | type 1 or insulin-deficient patients, as per the doctor's sick-day plan | Project skill (threshold: Q5) |
| 7.9 | CGM data from Apple Health or Health Connect | never used for real-time alerts, because it can arrive hours late; patients are told this when they sign up | Project skill |
| 7.10 | Values read by AI from a photo (prescription, lab report, meter) | never used until a person confirms them | Functionality spec |
| 7.11 | Emergency text and clinic contact | visible on every alert screen | Functionality spec |
| 7.12 | Who responds to alerts | sign-up and every alert say clearly who, if anyone, sees the alert and when. The app is not an emergency service. Alerts to the clinic come only in version 3, after a response process is agreed | Functionality spec |

## 8. Medicines

| # | Rule | Proposed value | Source |
|---|---|---|---|
| 8.1 | Adherence | (doses taken on time + doses taken late within the window) ÷ doses scheduled × 100, per medicine and overall | Project skill |
| 8.2 | Late window | within 2 hours of the scheduled time; doses outside the window don't count as taken (*per patient*) | Project skill |
| 8.3 | Doctor's prescription | always overrides the timing defaults below | Functionality spec |

Default timing relative to food, used to set reminders (check brand labels, especially combination tablets):

| # | Medicine | Usual timing | Source / note |
|---|---|---|---|
| 8.4 | Metformin | with or after food | Product label. **[added]** Extended-release is usually taken with the evening meal |
| 8.5 | Glimepiride, gliclazide MR | with breakfast or the first main meal | Product labels |
| 8.6 | Glipizide | about 30 minutes before food | Product label. **[added]** Extended-release is taken with breakfast |
| 8.7 | Repaglinide | 0–30 minutes before meals; skip the dose if the meal is skipped | Product label |
| 8.8 | Acarbose, voglibose | with the first bite | Product labels (voglibose: just before the meal) |
| 8.9 | DPP-4 inhibitors, pioglitazone | with or without food | Product labels |
| 8.10 | SGLT2 inhibitors | usually morning; canagliflozin before the first meal | Product labels |
| 8.11 | Oral semaglutide | empty stomach with a small sip of water, at least 30 minutes before food | Product label |
| 8.12 | Regular or human premix insulin | about 30 minutes before food | Product labels |
| 8.13 | Rapid-acting or premix analogue insulin | 0–15 minutes before food | Product labels (some products differ) |
| 8.14 | Basal insulin | same time each day | Product labels |

## 9. Glucose checking schedule (defaults the patient sees as reminders)

| # | Patient group | When to check | How often |
|---|---|---|---|
| 9.1 | Diet or tablets, stable | fasting, plus 2 h after one main meal (rotate meals) | 2–3 days a week |
| 9.2 | New or changed medicine | fasting daily, plus 2 h after one meal | daily for 2 weeks |
| 9.3 | Before a review visit | before and 2 h after all 3 meals, plus bedtime | 3 days |
| 9.4 | Basal insulin | fasting daily; 3 am if a low is suspected | daily |
| 9.5 | Mealtime or premix insulin | before meals and bedtime; some 2-hour checks | every day |
| 9.6 | CGM users | automatic; review a 14-day report | continuous |
| 9.7 | Default reminder times | fasting 07:00, before lunch 13:00, before dinner 19:30, bedtime 22:00; the patient can change them | — |
| 9.8 | After-meal check | a reminder 2 hours after the patient taps "I started eating" | — |

Source: functionality spec (proposed defaults).

## 10. Reference values for the doctor

These are shown to the doctor as information. The app never shows them to a patient as a diagnosis.

| # | Measure | Proposed value | Source |
|---|---|---|---|
| 10.1 | HbA1c | below 5.7% normal; 5.7–6.4% prediabetes range; 6.5% or more diabetes range | ADA Standards of Care, diagnosis |
| 10.2 | Fasting plasma glucose | below 100 normal; 100–125 prediabetes range; 126 or more diabetes range | ADA. Note: WHO uses 110–125 for impaired fasting glucose (Q12) |
| 10.3 | 2-hour 75 g OGTT | below 140 normal; 140–199 prediabetes range; 200 or more diabetes range | ADA; WHO |
| 10.4 | HOMA-IR | fasting insulin (µU/mL) × fasting glucose (mg/dL) ÷ 405; trend shown, cut-off set by the doctor | Matthews et al., *Diabetologia* 1985;28:412 |
| 10.5 | TyG index | ln[triglycerides (mg/dL) × fasting glucose (mg/dL) ÷ 2]; trend shown, cut-off set by the doctor | Simental-Mendía et al., *Metab Syndr Relat Disord* 2008;6:299 |
| 10.6 | BMI (Asian) | normal 18.5–22.9; overweight 23–24.9; obese 25 or more (kg/m²) | WHO Asia-Pacific report (2000). The Indian consensus (Misra et al., *JAPI* 2009;57:163) gives the same cut-offs but starts normal at 18.0. Please choose 18.5 or 18.0 |
| 10.7 | Waist | 90 cm or more for men, 80 cm or more for women | Misra 2009 |
| 10.8 | eGFR | the lab's reported value; the app doesn't calculate it | Project skill |

## 11. Lifestyle and prevention

| # | Rule | Proposed value | Source |
|---|---|---|---|
| 11.1 | Activity goal | at least 150 minutes of moderate activity a week | ADA; project skill |
| 11.2 | Weight-loss goal if overweight | 5–7% of starting weight (*per patient*) | Diabetes Prevention Program; project skill |
| 11.3 | After-meal rise | 2-hour after-meal reading minus the before-meal reading | Project skill |
| 11.4 | Risk questionnaire | Indian Diabetes Risk Score (IDRS), scored as below | Mohan et al., *JAPI* 2005;53:759 |
| 11.5 | Retest reminder | once a year | Functionality spec |
| 11.6 | A result in the diabetes range without clear symptoms | shown as "needs a confirmation test", never as a diagnosis | Functionality spec |
| 11.7 | CGM | never used to diagnose diabetes or prediabetes | Functionality spec |
| 11.8 | Advice shown to people | each piece of advice shows its guideline source; a named doctor reviews it every year | Functionality spec |

**[added]** IDRS scoring, for checking against the original paper:

| Question | Answers | Points |
|---|---|---|
| Age | under 35 / 35–49 / 50 or more | 0 / 20 / 30 |
| Waist, women | under 80 / 80–89 / 90 cm or more | 0 / 10 / 20 |
| Waist, men | under 90 / 90–99 / 100 cm or more | 0 / 10 / 20 |
| Physical activity | regular exercise and strenuous work / one of these / neither | 0 / 20 / 30 |
| Family history of diabetes | none / one parent / both parents | 0 / 10 / 20 |
| Result | below 30 low risk; 30–50 moderate risk; 60 or more high risk | — |

Also check whether the authors (Madras Diabetes Research Foundation) need to give permission before IDRS is used in an app.

## 12. Questions for you

Questions 1–8 are needed before the first features (logging and the low and high glucose screens). The rest are needed before the first reports.

1. **Pregnancy.** Version 1 leaves pregnancy out. If a registered patient becomes pregnant or has gestational diabetes, what should the app do: pause targets and alerts and advise following the obstetric team, or let you set special targets?
2. **One reading's status.** Should the word "in range" for a single reading use the fixed 70–180 band (3.3), or the patient's own target for that time of day (for example 80–130 before meals)?
3. **"With symptoms" (7.5).** Which symptoms count: thirst, frequent urination, blurred vision, tiredness, others?
4. **Repeated highs (7.7).** How many readings above which value, over what time, before the app asks the patient to contact you?
5. **Ketones (7.8).** At what glucose level should type 1 or insulin-deficient patients be prompted to check ketones, and what are your sick-day instructions?
6. **Insulin dose limit (2.4).** If a patient types a dose above their limit, should the app block it or ask them to confirm?
7. **Too few readings (6.3).** How many readings in a time slot before the app shows an average?
8. **After a treated low (7.2).** Once the reading is back above 70, should the app advise a snack or meal? ADA's professional standard advises this. And should the carbohydrate amount be 15 g or 15–20 g?
9. **"For review" flags in reports.** Which observations should be flagged, and at what thresholds? For example: lows below 54 in one time window, adherence below a set %, no readings for a set number of days.
10. **Older or high-risk (4.9–4.11).** Your choice for each patient, or a rule (for example, by age)?
11. **HOMA-IR and TyG (10.4–10.5).** Do you want reports to flag values above a cut-off? If so, which cut-offs?
12. **Indian guidance.** Should any RSSDI or ICMR value replace an ADA value above (for example, the fasting glucose range in 10.2)?

---

## Sign-off

| Version | Date | Approved by | Changes |
|---|---|---|---|
| 0.1 (draft) | 16 Dec 2026 | not approved | First draft from the project skill and the functionality spec |
