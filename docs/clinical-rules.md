# Clinical rules: HEAL THE D I

**Status: DRAFT v0.3, not approved.** No feature may use these values until the clinical owner approves them. Version 1.0 will be marked approved only after the clinical owner has reviewed and signed off the clinical rules, the data validation, the duplicate prevention and the safety workflows (owner's instruction, 16 December 2026).
Updated 16 December 2026 (v0.3).

**What this is.** Every medical number and rule used by the app, the reports and the AI features, in one place. Each rule has a number (for example 4.1), so the code and the rules settings file (`config/clinical-rules.json`) can point back to it.

**Marks used**
- **Decided**: chosen by the clinical owner on 16 December 2026.
- **[new]**: a proposal added in this version by Claude, for your decision. Section 17 lists them as questions.
- Lines with neither mark are earlier proposals from the project documents, still waiting for approval.
- *per patient*: a default the doctor can change for each patient.
- *to verify*: taken from a guideline summary or report, not yet checked against the guideline's full text. It is checked before you approve the rule.

**How to review.** Reply by rule number. "Approve all proposals except 7.18: 2 days" is enough.

**Clinical references (Decided).** ADA Standards of Care 2026, RSSDI, WHO and applicable Indian national recommendations. Where they differ, the chosen value and the difference are written next to the rule. A named doctor reviews these rules every year, including against each new ADA edition (ADA publishes one every December). **[new]** ADA Standards of Care 2027 was published on 14 December 2026. Proposal: adopt it as the ADA reference once the details marked *to verify* are checked (Q23). Until you decide, ADA 2026 stays the reference. The 2027 changes found so far are in 18C and next to the rules they touch.

**Keeping up with new guidelines.** Section 18: new guidelines are found and proposed automatically, but nothing changes in the app until you approve it.

**After approval.** This file becomes v1.0, the values in `config/clinical-rules.json` are marked approved, and every report records which version it used. Any later change needs a new approval and a new version number.

Drafted by Claude from the project skill (`.claude/skills/diabetes-monitoring-app/SKILL.md`), the functionality spec and the owner's "Clinical rules & AI personalisation framework, India" (16 December 2026). The design behind sections 13–16 is in `docs/architecture.md`.

**What changed since v0.2 (guideline update, 16 December 2026)**
- The rules were checked against the newest guidelines found on 16 December 2026 (18B, 18C). No **Decided** value was changed; where a newer guideline differs, the difference is written next to the rule.
- New proposals from current guidelines: time in tight range (4.13), ketone testing while ill (7.21), the 1-hour OGTT (10.9), the 2025 Indian obesity definition (10.10), diabetes types including malnutrition-related diabetes (10.11), foot checks by risk (11.11) and CGM for any diabetes treatment (11.12).
- New section 18: the guideline watch, which covers how new guidelines are found, proposed, approved and recorded.
- New questions 23–30 in section 17.
- The changes in v0.2 are listed in the sign-off table.

---

## 1. Units and conversions

| # | Rule | Value | Source |
|---|---|---|---|
| 1.1 | Glucose is stored in | mg/dL, always | Project skill |
| 1.2 | Display unit | mg/dL by default; the patient can switch to mmol/L | Project skill |
| 1.3 | mg/dL to mmol/L | divide by 18.016; show 1 decimal | Molar mass of glucose (180.16 g/mol) |
| 1.4 | HbA1c % to mmol/mol | (% − 2.15) × 10.929 | IFCC–NGSP master equation |

## 2. Checks when a value is typed in

| # | Rule | Value | Source |
|---|---|---|---|
| 2.1 | Glucose values accepted | 20–600 mg/dL; meter "LO" and "HI" saved as below or above that range | Project skill (usual meter range) |
| 2.2 | Possible unit mistake | a mg/dL user who types a value below 35 is asked "Did you mean mmol/L?" before saving | Project skill |
| 2.3 | Insulin dose steps | whole or half units only | Project skill |
| 2.4 | Insulin dose limit | **Decided:** no universal limit. The app records the prescribed insulin and each dose actually taken (8.15), and never calculates or changes a dose | Owner's answer to Q6 |
| 2.5 | A logged dose that differs from the prescription | **[new]** the app asks the patient to check the entry (for example "Your prescribed dose is 18 units. You entered 81. Is that right?"), saves what the patient confirms and gives no advice | Proposal: an entry check, not dose advice |

## 3. Glucose status

### Bands for CGM and charts

These fixed bands are used for CGM time in range, the 24-hour profile and charts. Each is shown with a word and a colour, never colour alone. The colours are the same for every patient.

| # | Band | mg/dL | Word | Colour | Source |
|---|---|---|---|---|---|
| 3.1 | Very high | above 250 | very high | orange | International Consensus on Time in Range (Battelino et al., *Diabetes Care* 2019;42:1593) |
| 3.2 | High | 181–250 | high | yellow | same |
| 3.3 | Target | 70–180 | in range | green | same |
| 3.4 | Low | 54–69 | low | red | same |
| 3.5 | Very low | below 54 | very low | dark red | same |

### A single reading

| # | Rule | Value | Source |
|---|---|---|---|
| 3.6 | Single reading, person with diabetes | **Decided:** judged against the target for its context: before meals 80–130; 1–2 hours after a meal below 180; CGM readings 70–180. **[new]** Fasting readings use the before-meal target, as ADA does | Owner's answer to Q2; ADA |
| 3.7 | Bedtime, 3 am and random readings | **[new]** judged against 70–180 until the doctor sets a target for the patient | Proposal |
| 3.8 | How a single reading is shown | **[new]** Within its target: green, "in target". Above target up to 250: yellow, "above target". Above 250: orange, "very high". From 70 up to the lower end of the target (for example 70–79 before a meal): yellow, "below target". 54–69: red, "low". Below 54: dark red, "very low" | Proposal; uses only the status colours the design system reserves |
| 3.9 | Person without diagnosed diabetes | **Decided:** a separate screening interpretation (11.9–11.10), never these targets | Owner's answer to Q2 |

## 4. Default targets for most non-pregnant adults (*per patient*)

| # | Measure | Goal | Source |
|---|---|---|---|
| 4.1 | Before meals (and fasting, 3.6) | 80–130 mg/dL | **Decided** (Q2); ADA. RSSDI's 2017 recommendations used below 115 before meals |
| 4.2 | 1–2 hours after a meal | below 180 mg/dL | **Decided** (Q2); ADA. RSSDI's 2017 recommendations used 140–180 after meals |
| 4.3 | HbA1c | below 7% | ADA; RSSDI-ESI 2020 (7% or below, individualised) |
| 4.4 | CGM time in range (70–180) | above 70% | Battelino 2019; the range is **Decided** (Q2) |
| 4.5 | CGM time below 70 | below 4% | Battelino 2019 |
| 4.6 | CGM time below 54 | below 1% | Battelino 2019 |
| 4.7 | CGM time above 180 | below 25% | Battelino 2019 |
| 4.8 | CGM time above 250 | below 5% | Battelino 2019 |
| 4.9 | Older or high-risk profile: time in range | above 50% | Battelino 2019 |
| 4.10 | Older or high-risk profile: time below 70 | below 1% | Battelino 2019 |
| 4.11 | Older or high-risk profile: time above 250 | below 10%. **Decided:** only for patients in a specified older or high-risk profile, never for everyone | Battelino 2019; owner's decision 4 |
| 4.12 | Glucose variability (CV) | 36% or less | International consensus on CGM use (Danne et al., *Diabetes Care* 2017;40:1631) |
| 4.13 | CGM time in tight range (70–140) | **[new]** shown to the doctor as an extra figure, with no target and no colour band, until a guideline sets a target | Proposal; international consensus on CGM metrics for clinical trials (Battelino et al., *Lancet Diabetes Endocrinol* 2023), *to verify* |

Rules 4.9–4.11 apply only to patients placed in the older or high-risk profile. Who goes in that profile is still open (Q20).

## 5. CGM calculations for doctor reports

| # | Rule | Value | Source |
|---|---|---|---|
| 5.1 | Minimum data | **Decided:** at least 14 days and at least 70% active sensor data; otherwise the report says "not enough data" | Owner's answer to Q7; Battelino 2019 |
| 5.2 | Coefficient of variation (CV) | SD ÷ mean × 100 | Danne 2017 |
| 5.3 | Glucose management indicator (GMI) | 3.31 + 0.02392 × mean glucose (mg/dL), in % | Bergenstal et al., *Diabetes Care* 2018;41:2275 |
| 5.4 | Time in each band | % of readings in each band of section 3 | Battelino 2019 |
| 5.5 | 24-hour profile (AGP) | median with 5th, 25th, 75th and 95th percentiles by time of day | Battelino 2019 |

## 6. Finger-prick (SMBG) summary

| # | Rule | Value | Source |
|---|---|---|---|
| 6.1 | Time slots | fasting; before, 1 hour after and 2 hours after breakfast, lunch and dinner; bedtime; 3 am; random. **Decided:** 1-hour and 2-hour after-meal readings are both captured | Project skill; owner's framework §4 |
| 6.2 | Per slot | number of readings, average, lowest, highest, % within the patient's target, number below 70 and below 54 | Project skill |
| 6.3 | Too few readings | **Decided:** follows 12.1 (1 reading: individual result; 2–6: preliminary observations; 7 or more: preliminary average) | Owner's answer to Q7 |
| 6.4 | Always shown | **Decided:** the number of readings and the missing data | Owner's answer to Q7 |

## 7. Safety workflows: low glucose, high glucose, sick days, pregnancy

The exact words patients see on these screens will be drafted separately, in `docs/clinical-content/`, for your approval.

### 7A. Low glucose

| # | Rule | Value | Source |
|---|---|---|---|
| 7.1 | Low glucose screen opens | reading below 70 mg/dL, or the patient's own threshold (*per patient*) | ADA; project skill |
| 7.2 | Treating a low ("15–15") | **Decided:** 15 g of fast-acting glucose or carbohydrate; recheck after 15 minutes; repeat if still below 70. Recheck timer on screen; event logged. ADA's professional standard says 15–20 g; 15 g is the chosen value | Owner's decision 3 and answer to Q8 |
| 7.3 | Severe low | below 54, or confusion or fainting: urgent wording; nothing by mouth if the person is unconscious or can't swallow safely; glucagon if prescribed and a trained person is present; call 112 or 108; emergency call button on screen | Project skill; functionality spec |
| 7.4 | Low levels in reports | level 1: 54–69; level 2: below 54; level 3: needed help from another person | ADA; International Hypoglycaemia Study Group (*Diabetes Care* 2017;40:155) |
| 7.13 | After a treated low | **Decided:** once above 70, a follow-up snack is suggested only if the next meal is more than 1 hour away. No automatic snack advice after every low | Owner's answer to Q8 |
| 7.14 | Still low after repeated treatment | **[new]** still below 70 after 3 rounds, or getting worse: the severe-low steps (7.3) | Proposal |

### 7B. High glucose

| # | Rule | Value | Source |
|---|---|---|---|
| 7.5 | Contact the clinic the same day | above 250 with a clinical-review symptom (7.15), or any reading above 300 | Functionality spec; symptoms **Decided** (Q3) |
| 7.6 | Go to emergency | above 250 with an emergency symptom (7.16) | Functionality spec; project skill; symptoms **Decided** (Q3) |
| 7.7 | Repeated highs | **Decided:** one high reading is recorded and shown in context. Two or more separate high readings raise an initial pattern flag. Highs persisting over 3–7 days raise a trend alert and a flag for clinician review. These are app workflow thresholds, not diagnostic criteria. Persistent highs are never ignored because there are no symptoms | Owner's answer to Q4; owner's framework §14 |
| 7.15 | Clinical-review symptoms | **Decided:** passing a lot of urine (polyuria), great thirst (polydipsia), unexplained weight loss, fatigue, blurred vision, dehydration. **[new]** Dehydration counts here when mild; with vomiting, or when fluids can't be kept down, it is an emergency symptom | Owner's answer to Q3 |
| 7.16 | Emergency symptoms | **Decided:** vomiting, abdominal pain, drowsiness, abnormal breathing. Confusion is added from the project skill | Owner's answer to Q3; project skill |
| 7.17 | Emergency symptoms with a reading of 250 or below | **[new]** Drowsiness, confusion or abnormal breathing: emergency advice for everyone. Vomiting or abdominal pain: emergency advice for type 1, insulin-deficient and SGLT2 inhibitor patients, because ketoacidosis can occur with near-normal glucose, especially on SGLT2 inhibitors; for others, the sick-day steps (7.8) and same-day contact | Proposal; SGLT2 inhibitor product labels (ketoacidosis warning) |
| 7.18 | Definitions for 7.7 | **[new]** "High" means above the patient's target for that reading's context (3.6). "Separate" means at least 1 hour apart, so a recheck doesn't count twice. "Persisting over 3–7 days" means high readings on at least 3 different days within any 7 days | Proposal |
| 7.19 | Who sees a pattern flag or trend alert | **[new]** In version 1: the patient (who is asked to contact the doctor), the doctor portal's review list and the next report. No one at the clinic is notified in real time; alerts to the clinic need an agreed response process first (version 3) | Project skill; proposal |

### 7C. Sick days and ketones

| # | Rule | Value | Source |
|---|---|---|---|
| 7.8 | Sick-day steps | **Decided:** start when the patient logs fever, infection, vomiting, diarrhoea, dehydration or eating less than usual. Patients with type 1 diabetes, insulin deficiency or on an SGLT2 inhibitor are prioritised and prompted to check ketones when indicated. The app shows the doctor's written sick-day plan for that patient. It never stops basal insulin and never changes any medicine on its own | Owner's answer to Q5 |
| 7.20 | When a ketone check is "indicated" | **[new]** for the priority patients in 7.8: whenever sick-day steps start, and whenever glucose is above 250 | Proposal; ISPAD sick-day guidance (ADA's patient advice uses above 240) |
| 7.21 | Ketone results | **[new]** Blood ketones (mmol/L): below 0.6 normal; 0.6–1.4 raised: follow the sick-day plan and recheck in 2 hours; 1.5–2.9 high: contact the clinic now; 3.0 or more: emergency. Urine ketones: moderate or large: contact the clinic now. Any ketone result with an emergency symptom: emergency. While ill, glucose and ketones are checked every 1–2 hours, or as the doctor's sick-day plan says. A blood ketone test is preferred to a urine test when the patient has a meter | Proposal; ISPAD 2022 sick-day guideline (Phelan et al., *Pediatr Diabetes* 2022), still the newest ISPAD sick-day chapter on 16 Dec 2026. ISPAD writes for children and young people, so the doctor confirms it for adults; cut-offs differ slightly between sources |

### 7D. Every alert

| # | Rule | Value | Source |
|---|---|---|---|
| 7.9 | CGM data from Apple Health or Health Connect | never used for real-time alerts, because it can arrive hours late; patients are told this when they sign up | Project skill |
| 7.10 | Values read by AI (prescription, lab report, meter, health-app screenshot or file) | never used until a person confirms them (section 13) | Functionality spec; owner's framework §9 |
| 7.11 | Emergency text and clinic contact | visible on every alert screen | Functionality spec |
| 7.12 | Who responds to alerts | sign-up and every alert say clearly who, if anyone, sees the alert and when. The app is not an emergency service | Functionality spec |

### 7E. Pregnancy

| # | Rule | Value | Source |
|---|---|---|---|
| 7.22 | Pregnancy | **Decided:** excluded from the standard adult pathway. A separate, clinician-supervised pregnancy pathway will be created | Owner's answer to Q1 |
| 7.23 | Until that pathway exists | **[new]** When the patient or doctor records a pregnancy or gestational diabetes: standard targets, pattern flags and personal observations switch off; the app says to follow the pregnancy care team's plan; the low-glucose screen and emergency text stay on; the doctor portal flags the patient | Proposal |
| 7.24 | Targets in the pregnancy pathway | **[new]** Either set by the clinician for each patient, with no defaults; or ADA's pregnancy targets as defaults (fasting below 95, 1 hour after a meal below 140, 2 hours after a meal below 120 mg/dL). Please choose | Proposal; ADA Standards of Care, management of diabetes in pregnancy |

## 8. Medicines

| # | Rule | Value | Source |
|---|---|---|---|
| 8.1 | Adherence | (doses taken on time + doses taken late within the window) ÷ doses scheduled × 100, per medicine and overall | Project skill |
| 8.2 | Late window | within 2 hours of the scheduled time; doses outside the window don't count as taken (*per patient*) | Project skill |
| 8.3 | Doctor's prescription | always overrides the timing defaults below | Functionality spec |
| 8.15 | Insulin record | **Decided:** the prescribed insulin's name, dose and timing, and each dose actually taken (time and units). The app never calculates or changes a dose | Owner's answer to Q6 |

Default timing relative to food, used to set reminders (check brand labels, especially combination tablets):

| # | Medicine | Usual timing | Source / note |
|---|---|---|---|
| 8.4 | Metformin | with or after food | Product label. Extended-release is usually taken with the evening meal |
| 8.5 | Glimepiride, gliclazide MR | with breakfast or the first main meal | Product labels |
| 8.6 | Glipizide | about 30 minutes before food | Product label. Extended-release is taken with breakfast |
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
| 9.8 | After-meal checks | **Decided:** 1-hour and 2-hour readings are both captured. **[new]** Default: a reminder 2 hours after the patient taps "I started eating"; the doctor can add a 1-hour reminder for a patient | Owner's framework §4; proposal |

Source for 9.1–9.7: functionality spec (proposed defaults).

## 10. Reference values for the doctor

These are shown to the doctor as information. The app never shows them to a patient as a diagnosis.

| # | Measure | Value | Source |
|---|---|---|---|
| 10.1 | HbA1c | below 5.7% normal; 5.7–6.4% prediabetes range; 6.5% or more diabetes range | ADA Standards of Care, diagnosis |
| 10.2 | Fasting plasma glucose | below 100 normal; 100–125 prediabetes range; 126 or more diabetes range. **Decided:** ADA/RSSDI 100–125 for the prediabetes range. WHO's impaired fasting glucose range is 110–125 | ADA; RSSDI; WHO; owner's decision 2 |
| 10.3 | 2-hour 75 g OGTT | below 140 normal; 140–199 prediabetes range; 200 or more diabetes range | ADA; WHO |
| 10.4 | HOMA-IR | fasting insulin (µU/mL) × fasting glucose (mg/dL) ÷ 405; trend shown, cut-off set by the doctor | Matthews et al., *Diabetologia* 1985;28:412 |
| 10.5 | TyG index | ln[triglycerides (mg/dL) × fasting glucose (mg/dL) ÷ 2]; trend shown, cut-off set by the doctor | Simental-Mendía et al., *Metab Syndr Relat Disord* 2008;6:299 |
| 10.6 | BMI (Asian Indian) | **Decided:** normal 18.5–22.9; overweight 23–24.9; obesity 25 or more (kg/m²) | Owner's decision 1; WHO Asia-Pacific report (2000). The Indian consensus (Misra et al., *JAPI* 2009;57:163) starts normal at 18.0 |
| 10.7 | Waist | 90 cm or more for men, 80 cm or more for women | Misra 2009 |
| 10.8 | eGFR | the lab's reported value; the app doesn't calculate it | Project skill |
| 10.9 | 1-hour 75 g OGTT, only when a lab reports it | **[new]** below 155 normal; 155 or more intermediate hyperglycaemia; 209 or more diabetes range, needs a confirmation test. Shown to the doctor only | IDF position statement (Bergman et al., *Diabetes Res Clin Pract* 2024;209:111589). ADA's diagnostic criteria use the 2-hour value; whether ADA 2027 mentions the 1-hour test is *to verify* |
| 10.10 | Obesity, 2025 Indian definition (doctor view) | **[new]** For information, beside the **Decided** BMI labels in 10.6. Obesity starts at BMI 23. Stage 1: no effect on daily activities or organ function. Stage 2: also a large waist or waist-to-height ratio, plus an obesity-related condition or limits on daily activities. The 10.6 labels stay unless you choose this definition (Q26) | Misra et al., "Revised definition of obesity in Asian Indians living in India", *Diabetes Metab Syndr* 2025 (PubMed 39814628); exact criteria *to verify* |
| 10.11 | Diabetes types recorded | **[new]** prediabetes; type 2; type 1; gestational; malnutrition-related diabetes; other (with a note). Malnutrition-related diabetes is added because ADA 2027 recognises it as a separate type, and it is relevant in India | ADA Standards of Care 2027, summary of revisions, *to verify*; IDF 2025 ("type 5 diabetes"), *to verify* |

## 11. Lifestyle, prevention and screening

| # | Rule | Value | Source |
|---|---|---|---|
| 11.1 | Activity goal | at least 150 minutes of moderate activity a week | ADA; project skill |
| 11.2 | Weight-loss goal if overweight | 5–7% of starting weight (*per patient*) | Diabetes Prevention Program; project skill |
| 11.3 | After-meal rise | the 1-hour or 2-hour after-meal reading minus the before-meal reading | Project skill; owner's framework §4 |
| 11.4 | Risk questionnaire | **Decided:** the Indian Diabetes Risk Score (MDRF-IDRS) scoring table is not reproduced in the project, in documents or in the app, until licensing and permission are clarified with the Madras Diabetes Research Foundation | Owner's decision 5 |
| 11.5 | Retest reminder | once a year | Functionality spec |
| 11.6 | A result in the diabetes range without clear symptoms | shown as "needs a confirmation test", never as a diagnosis | Functionality spec |
| 11.7 | CGM | never used to diagnose diabetes or prediabetes | Functionality spec |
| 11.8 | Advice shown to people | each piece of advice shows its guideline source; a named doctor reviews it every year | Functionality spec |
| 11.9 | Home readings, person without diagnosed diabetes | **Decided:** a separate screening interpretation; diabetes is never diagnosed from home glucometer readings alone | Owner's answer to Q2; owner's framework §14 |
| 11.10 | Screening interpretation of home readings | **[new]** Fasting: below 100 "in the usual range"; 100–125 "higher than usual: a lab test is advised"; 126 or more "high: a lab test is advised soon". 2 hours after a meal, or random: below 140 "in the usual range"; 140–199 "higher than usual: a lab test is advised"; 200 or more "high: a lab test is advised soon; with symptoms, contact your doctor the same day" | Proposal, from the lab cut-offs in 10.2–10.3 |
| 11.11 | Foot checks | **[new]** The foot self-check (photo and checklist) is offered daily to patients with neuropathy or a foot-risk category set by the doctor. A professional foot examination reminder comes at the interval for that category: yearly at risk 0, every 6–12 months at risk 1, every 3–6 months at risk 2, every 1–3 months at risk 3 (*per patient*) | Proposal; IWGDF guidelines 2023 (risk-based intervals); ADA Standards of Care (foot examination at least yearly). ADA 2027 reorganises foot care by risk, *to verify* |
| 11.12 | Who can use CGM features | **[new]** any patient with diabetes whose doctor turns them on, whatever the treatment (including type 2 not on insulin). Never used for diagnosis (11.7) | Proposal; ADA 2027 reports stronger CGM recommendations, including type 2 not on insulin and at diagnosis, *to verify* |

## 12. How much data, and reports

| # | Rule | Value | Source |
|---|---|---|---|
| 12.1 | Data sufficiency | **Decided:** 1 reading: individual result. 2–6 readings: preliminary observations, no average. 7 or more readings: preliminary average. 14 days: trend analysis. 28 days: monthly response report. 56 days: comparison of two periods | Owner's answer to Q7 |
| 12.2 | Counting readings | **[new]** counted per context (for example fasting) for slot averages, and over all readings for the overall average | Proposal |
| 12.3 | Always shown | **Decided:** the number of readings and the missing data, wherever an average or trend appears | Owner's answer to Q7 |
| 12.4 | Missing data | **[new]** readings due under the patient's checking schedule (section 9) but not recorded; days with no readings; for CGM, the % of possible sensor data that is missing | Proposal |
| 12.5 | Reports | **Decided:** 7-day preliminary observations; 14-day trend report; 28-day personalised response report; 56-day comparative report; 84-day longitudinal report | Owner's framework §12 |
| 12.6 | Every report includes | **Decided:** average glucose; fasting and after-meal averages separately; number of readings; observation period; missing data; comparison with clinical targets; medicine and lifestyle changes; activity and sleep summaries; weight trend; improvement or deterioration; data source and quality; recommendations for clinician review | Owner's framework §12 |
| 12.7 | "Improved", "worse" or "about the same" | **[new]** compared with the previous period of the same length, and only when both periods meet 12.1. "About the same" when average glucose changes by less than 10 mg/dL, or CGM time in range by less than 5 percentage points | Proposal; Battelino 2019 (each 5% of time in range is clinically meaningful); the 10 mg/dL figure is a suggestion |
| 12.8 | Remission | **Decided:** short-term improvement is never described as remission | Owner's framework §14 |
| 12.9 | Recommendations for clinician review | written as observations, never as a diagnosis or a dose change | Project skill |

## 13. Data from devices, uploads and AI reading (data validation)

| # | Rule | Value | Source |
|---|---|---|---|
| 13.1 | Two ways in | **Decided:** direct connection to health platforms and devices, with the patient's permission; and upload of screenshots or files (images, CSV, PDF, JSON exports). Both feed one standard data structure | Owner's framework §5 |
| 13.2 | What every measurement records | **Decided:** patient; measurement type; value; unit; measurement time; reporting period; source device or app; how it was obtained (direct connection, screenshot, PDF, file, typed); original record id; validation status; extraction confidence when AI-read; duplicate status; confirmation status | Owner's framework §5, §10 |
| 13.3 | Raw and derived data | **Decided:** raw imported data is kept separately from processed values and calculated metrics. Incompatible units or measurement definitions are never combined | Owner's framework §10 |
| 13.4 | Wearable estimates | **Decided:** calories, heart-rate variability, sleep stages and similar estimates are shown with their source. They are not assumed equally accurate across makers and are not treated as verified clinical measurements | Owner's framework §5, §14 |
| 13.5 | AI reading | **Decided:** identifies the source app or device, the patient and the reporting period; reads numbers, units, dates, timestamps, chart labels and daily, weekly or monthly summaries; marks missing or unclear values; compares the result with existing records. It never invents a missing value or estimates an exact number from an unclear chart. A blurred, cropped or unreadable image gets a request for a clearer screenshot or the original export | Owner's framework §6 |
| 13.6 | Validation checks | **Decided:** image quality (readable; dates visible; units identifiable; nothing important cropped); consistency (plausible values; correct units; valid timestamps; identifiable period; daily totals consistent with the period; missing values found); source (originating app or device; how it was obtained; original kept; maker-reported values kept apart from AI-read values) | Owner's framework §7 |
| 13.7 | Plausible ranges | **[new]** glucose 20–600 mg/dL (2.1); steps 0–100,000 a day; heart rate 25–250 and resting heart rate 30–150 beats a minute; heart-rate variability 1–300 ms; sleep 0–24 hours a day; weight 20–300 kg; waist 40–200 cm; blood pressure 50–300 / 30–200 mmHg. A value outside these is held for the patient to check, never deleted | Proposal |
| 13.8 | Confidence classes | **Decided:** high: clear values and identifiable units. Moderate: some uncertainty; the patient must confirm. Low: unreadable or ambiguous; not used, and a re-upload is requested. Confidence is never presented as proof that a measurement is clinically accurate. Uncertain values are never accepted silently | Owner's framework §7 |
| 13.9 | Review screen | **Decided:** shows the source app, reporting dates, values, units, daily or weekly summaries, missing values, confidence and any possible-duplicate warning, with three actions: accept, edit or correct, re-upload | Owner's framework §9 |
| 13.10 | What enters the record | **Decided:** only accepted and validated data enters the confirmed patient record; high-confidence values also need the patient's acceptance (7.10). Corrections are kept with the original AI-read values, as an audit trail | Owner's framework §9 |
| 13.11 | Permissions | **Decided:** consent before connecting a health platform; only the permissions needed; the patient can disconnect devices and manage permissions at any time; uploaded third-party screenshots are not used for unrelated purposes without consent | Owner's framework §14 |

## 14. Duplicate prevention

| # | Rule | Value | Source |
|---|---|---|---|
| 14.1 | Checks on every upload and import | **Decided:** identical file; identical image, including resized or compressed copies; source app; dates and reporting period; device and patient; measurement times; duplicate activity records | Owner's framework §8 |
| 14.2 | Exact duplicate | **Decided:** not added again; the patient is told | Owner's framework §8 |
| 14.3 | Similar screenshot | **Decided:** flagged for review. **[new]** The patient sees it beside the earlier upload and chooses "same data" or "new data" | Owner's framework §8; proposal |
| 14.4 | Same period from different devices | **Decided:** checked for whether the records are separate measurements or overlapping summaries; the same daily totals are never added twice. **[new]** For daily totals (steps, distance, active minutes, calories, sleep), one source counts per day: the one the patient picks as primary, by default a watch or ring over the phone | Owner's framework §8; proposal |
| 14.5 | Updated report | **Decided:** the original is kept, and the newer version is processed as an update | Owner's framework §8 |
| 14.6 | Nothing deleted automatically | **Decided:** the original file is kept with its upload date, source, processing status and duplicate-check result | Owner's framework §8 |
| 14.7 | Repeat or new measurement | **Decided:** the system tells a repeated screenshot apart from a genuinely new measurement. **[new]** Same values at the same measurement times: a repeat. New measurement times: new data | Owner's framework §8; proposal |

## 15. Personal response analysis

| # | Rule | Value | Source |
|---|---|---|---|
| 15.1 | Purpose | **Decided:** understand how each person's glucose responds to diet and meal composition, medicines and their timing, activity, weight, sleep and daily routine, over 4, 8 and 12 weeks | Owner's framework §1 |
| 15.2 | Like with like | **Decided:** compare similar meals and similar measurement times | Owner's framework §4 |
| 15.3 | Associations, not causes | **Decided:** observations say what happened together ("generally lower on days when you walked after lunch"; "changed during the same period"), never that one thing caused another | Owner's framework §4, §11 |
| 15.4 | Minimum evidence | **[new]** at least 5 comparable occasions in each group compared (for example 5 lunches with a walk after and 5 without), with the counts shown | Proposal |
| 15.5 | Not treatment advice | **Decided:** an observation never suggests a dose change, stopping a medicine, or a diagnosis | Owner's framework §14; project skill |
| 15.6 | Wording | each kind of observation has patient-facing wording in `docs/clinical-content/`, approved by the doctor | Project skill |

## 16. Safety and governance

| # | Rule | Value | Source |
|---|---|---|---|
| 16.1 | Never | **Decided:** diagnose diabetes from home glucometer readings alone; change medication automatically; calculate insulin adjustments; recommend stopping a medicine; ignore persistent high glucose because there are no symptoms; describe short-term improvement as remission; treat AI-read or wearable data as verified clinical measurements without validation | Owner's framework §14 |
| 16.2 | Three separate layers | **Decided:** the clinical rules engine (thresholds, targets and safety protocols: this document); the personalisation engine (individual trends and lifestyle responses); the clinical decision-support engine (suggestions that need clinician oversight) | Owner's framework §14 |
| 16.3 | Decision-support suggestions | **[new]** shown only to the clinician, in the doctor portal; never shown to the patient as an instruction. The clinician decides | Proposal; project skill |
| 16.4 | Privacy and security | **Decided:** encryption in transit and at rest; access controls; audit logs; Indian data protection and medical-device regulations | Owner's framework §14; project skill |

## 17. Questions for you

Most questions come with a proposal in the rule named. You can reply "approve all proposals", or name the ones to change.

**Needed for the first features (glucose logging and the low, high and sick-day screens)**

1. **3.6** Should fasting readings use the before-meal target (80–130)?
2. **3.7** Should bedtime, 3 am and random readings be judged against 70–180 until you set a target?
3. **3.8** Do you approve the colours and words proposed for a single reading?
4. **2.5** When a logged insulin dose differs from the prescription, should the app ask the patient to check the entry?
5. **7.14** If a reading is still below 70 after 3 rounds of treatment, should the app switch to the severe-low steps?
6. **7.15** Should dehydration count as a clinical-review symptom when mild, and as an emergency symptom with vomiting or when fluids can't be kept down?
7. **7.17** What should happen with emergency symptoms when the reading is 250 or below?
8. **7.18** Do you approve the proposed definitions of "high", "separate" and "persisting" for repeated highs?
9. **7.19** In version 1, should trend alerts go only to the patient and the doctor portal, with no real-time notification to the clinic?
10. **7.20–7.21** When should the app prompt a ketone check, and what are the ketone result bands?
11. **7.23–7.24** How should the app behave for pregnancy until the pathway exists, and should the pathway use ADA's pregnancy targets as defaults or only targets you set?
12. **9.8** Should the after-meal reminder be at 2 hours by default, with a 1-hour reminder added per patient?
13. **11.10** Do you approve the screening wording for home readings in people without diabetes?

**Needed before uploads, personal observations and reports**

14. **12.2 and 12.4** How should readings be counted, and what counts as missing data?
15. **12.7** What change should count as "improved", "worse" or "about the same"?
16. **13.7** Do you approve the plausible ranges for device and upload data?
17. **14.3, 14.4 and 14.7** Do you approve the duplicate-handling details: who reviews a similar screenshot, which source counts for daily totals, and how a repeat is told from new data?
18. **15.4** How much evidence is needed before the app shows a personal observation?
19. **16.3** Should decision-support suggestions be shown to clinicians only?

**Still open from v0.1**

20. **4.9–4.11** Who goes in the older or high-risk profile: your choice for each patient, or a rule (for example by age)?
21. **"For review" flags in reports.** Which observations should be flagged, and at what thresholds? For example: lows below 54 in one time window, adherence below a set %, or no readings for a set number of days.
22. **10.4–10.5** Do you want reports to flag HOMA-IR or TyG values above a cut-off? If so, which cut-offs?

**From the guideline update (v0.3)**

23. **Header and 18B** Should ADA Standards of Care 2027 replace 2026 as the ADA reference, once the details marked *to verify* are checked against the full text?
24. **4.13** Should doctors see time in tight range (70–140), without a target?
25. **10.9** Should the 1-hour OGTT be interpreted when a lab reports it?
26. **10.10** Keep the decided BMI labels, move to the 2025 Indian obesity definition, or show both?
27. **10.11** Should malnutrition-related diabetes be one of the recorded diabetes types?
28. **11.11** Should foot-check reminders follow a risk category that you set for each patient?
29. **11.12** Should CGM features be available to any patient with diabetes whom you enable, whatever the treatment?
30. **18.1–18.9** Do you approve the guideline-watch process: monthly automatic checks that only propose, your approval for every change, and a 1-working-day flag for urgent safety notices?

The v0.1 question on Indian guidance is closed: your clinical references decision answers it, and differences are shown rule by rule, as in 10.2.

## 18. Guideline watch and updates

Medical guidelines change every year. This section says how the project finds new guidelines and how a change reaches the app. **"Automatic" means automatic checking, never automatic changing.** A new guideline value becomes a proposal for you. It reaches patients only after you approve it and a new version of these rules is released. How a check is run: `docs/guideline-watch/README.md`.

### 18A. How updates work

| # | Rule | Value | Source |
|---|---|---|---|
| 18.1 | What happens automatically | **[new]** A scheduled check reads the sources in 18B. It looks for new editions, updates, corrections, withdrawals and safety notices, and writes a dated check report in `docs/guideline-watch/`. When something affects a rule, it drafts the change: the rule numbers, the current value, the new guideline value, the exact citation and link, and what would change in the app. The draft is a pull request marked "needs doctor sign-off", with the changes marked **[new]** | Proposal; follows 16.2 and "After approval" at the top of this file |
| 18.2 | What never happens automatically | **[new]** No clinical value, threshold, target, safety step or patient-facing medical text changes without your approval. A **Decided** rule changes only on your instruction. Dosing guidance is never taken from guidelines into the app (16.1) | Proposal; owner's framework §14; project skill |
| 18.3 | How often | **[new]** Every source is checked once a month. ADA gets extra checks from December to January, because each new edition comes out in December, and whenever ADA publishes an update during the year. The named doctor does a full review once a year even if no change was found | Proposal |
| 18.4 | Urgent safety notices | **[new]** These are flagged to you within 1 working day: a withdrawn medicine; a drug-safety warning from CDSCO, the Pharmacovigilance Programme of India or another regulator about a medicine in the app's list; and any guideline change to a safety workflow in section 7. They are still applied only after your approval, which can be given as a fast-track version | Proposal |
| 18.5 | Approving a change | **[new]** You reply by rule number. The document and `config/clinical-rules.json` then get a new version number (after 1.0: 1.1, 1.2 and so on), `node config/check-clinical-rules.mjs` must pass, the release notes list the clinical changes separately, and the sign-off table records who approved what and when | Proposal; project skill §10 |
| 18.6 | Reports already made | **[new]** Every report keeps the rules version it used. Old reports are never recalculated silently. A recalculation is made only on request and is labelled with the new version | Proposal |
| 18.7 | Sources that can't be read automatically | **[new]** A source behind a paywall, or one the checking system can't reach, is listed as "manual check needed" in the check report. A source is never assumed unchanged. On 16 Dec 2026, ADA's own website couldn't be reached from the checking system, so the ADA 2027 details come from news and summary reports and are marked *to verify* | Proposal |
| 18.8 | Record of checks | **[new]** Every check is kept, including "no change", with its date, the sources checked and the result. Decisions are kept in the sign-off table and the git history | Proposal |
| 18.9 | Patient-facing text | **[new]** When an approved change affects a rule, the linked text in `docs/clinical-content/` is flagged for your review before release | Proposal; project skill §6 |

### 18B. Sources watched

| Source | In use now | Newest found on 16 Dec 2026 | How often it changes |
|---|---|---|---|
| ADA Standards of Care in Diabetes | 2026 (**Decided**) | 2027, published 14 Dec 2026 (*Diabetes Care* 2027;50 Suppl 1). Adoption proposed (Q23) | every December, plus updates during the year |
| RSSDI clinical practice recommendations (India) | RSSDI-ESI 2020 for type 2 diabetes | nothing newer found | every few years |
| ICMR guidelines (India) | type 2 diabetes 2018; type 1 diabetes 2022 | nothing newer than 2018 found for type 2; ICMR also publishes a Standard Treatment Workflow for type 2 diabetes (date to check) | every few years |
| WHO diagnostic criteria and guidelines | 2006 (fasting glucose and OGTT); 2011 (HbA1c) | no new diagnostic criteria found. New: first global guideline on diabetes in pregnancy (14 Nov 2025); first guideline on type 1 diabetes in adults (14 Nov 2026) | rarely; topic guidelines any time |
| IDF | used for 10.9 | Clinical Practice Recommendations for type 2 diabetes 2025; 1-hour OGTT position statement 2024 | irregular |
| ISPAD guidelines (sick days and ketones) | 2022 (7.20–7.21) | 2022 is still the newest sick-day chapter | every 4 years or so |
| International consensus on time in range | Battelino 2019 | no change to the targets found; the 2023 consensus on trial metrics adds time in tight range (4.13) | every few years |
| International Hypoglycaemia Study Group | 2017 (7.4) | not searched in this check | rarely |
| IWGDF diabetic foot guidelines | used for 11.11 | 2023 | every 4 years or so |
| Indian obesity and BMI definitions | WHO Asia-Pacific 2000; Misra 2009 (10.6–10.7) | revised Indian definition 2025 (10.10) | rarely |
| India's national NCD programme (NP-NCD) screening | not used yet | not searched in this check | irregular |
| Regulators and law: CDSCO (medical device software, drug alerts), Pharmacovigilance Programme of India, DPDP Act and Rules | project skill §8 | no CDSCO safety alert on diabetes medicines found for 2026. The Pharmacovigilance Programme's 2026 drug-safety alert list includes glimepiride (lichenoid drug eruption). Device and data-protection rules not searched in this check | any time |

### 18C. Changes found on 16 December 2026 (first check)

The full check report, with links, is in `docs/guideline-watch/2026-12-16.md`.

| Change found | Rules it touches | Proposal |
|---|---|---|
| ADA 2027 published | header, 18B | adopt it as the ADA reference once the *to verify* details are checked (Q23) |
| ADA 2027: CGM recommended more widely, including type 2 not on insulin and at diagnosis (*to verify*) | 11.12 | no limit by treatment in the app |
| ADA 2027: malnutrition-related diabetes as a separate type (*to verify*) | 10.11 | add the type |
| ADA 2027: foot care organised by risk, with risk-based screening intervals (*to verify*) | 11.11 | reminders by the risk category you set |
| ADA 2027: 5–7% as the first weight-loss goal (*to verify*) | 11.2 | no change needed |
| ADA 2027: other reported changes (blood pressure, lipids including Lp(a) and apoB, kidney disease, obesity medicines, once-weekly insulin, fatty liver disease, protein for older adults, hospital care) | none in version 1 | the app doesn't use these values; listed for your information |
| ADA 2027 changes to glucose targets, low-glucose levels or treatment, diagnostic cut-offs, sick days or pregnancy targets | sections 3, 4, 7 and 10 | none reported in the summaries found; to be confirmed from the full text before Q23 is answered |
| IDF 2024: 1-hour OGTT cut-offs | 10.9 | doctor reference only |
| Revised Indian obesity definition, 2025 | 10.10 | information beside 10.6 |
| ISPAD 2022 still current | 7.20–7.21 | no change to the bands; testing detail added |
| RSSDI: nothing newer than 2020 found | 4.1–4.3 | differences noted next to the rules |
| WHO 2025: first global guideline on diabetes in pregnancy | 7.22–7.24 | read when the pregnancy pathway is designed; compare its targets with ADA's in 7.24 |
| WHO 2026: first guideline on type 1 diabetes in adults (autoantibody and C-peptide tests when the type is unclear; regular glucose monitoring, including CGM) | 10.11, 11.12 | no change to the rules; information for you |
| Drug-safety alert list (Pharmacovigilance Programme of India, 2026): glimepiride and lichenoid drug eruption | 18.4 | flagged to you; the app gives no side-effect advice, so no rule changes |

---

## Sign-off

Version 1.0 needs the clinical owner's sign-off on the clinical rules (sections 1–12, 15–16 and 18), the data validation (section 13), the duplicate prevention (section 14) and the safety workflows (section 7).

| Version | Date | Approved by | Changes |
|---|---|---|---|
| 0.1 (draft) | 16 Dec 2026 | not approved | First draft from the project skill and the functionality spec |
| 0.2 (draft) | 16 Dec 2026 | not approved | Owner's decisions 1–5 and answers to questions 1–8; IDRS table removed; sections 12–16 from the owner's framework; new proposals marked [new] |
| 0.3 (draft) | 16 Dec 2026 | not approved | Checked against current guidelines (ADA 2027, IDF, ISPAD, IWGDF, revised Indian obesity definition); new proposals 4.13, 7.21, 10.9–10.11, 11.11–11.12; section 18 guideline watch; no Decided value changed |
