# Guideline watch: how a check is run

This is the step-by-step guide for checking whether medical guidelines have changed. A scheduled task (Claude), the developer or the doctor can follow it. The rules behind it are in `docs/clinical-rules.md` section 18 (still proposals until the clinical owner approves them).

**The one rule:** a check finds and proposes. It never changes a clinical value, threshold, target, safety step or patient-facing medical text by itself. Only the clinical owner approves changes.

## When

- Once a month (18.3).
- Extra ADA checks in December and January, when each new ADA Standards of Care edition comes out, and when ADA announces an update during the year.
- At once, for an urgent safety notice (18.4).

## Steps

1. **Read the list.** The sources and the edition in use for each are in `config/clinical-rules.json` (`guideline_sources`) and in `docs/clinical-rules.md` 18B.
2. **Look for news on each source.** Look for new editions, updates, corrections, withdrawals, and drug-safety notices from CDSCO, the Pharmacovigilance Programme of India or another regulator about medicines in the app's list. Prefer the publisher's own page. When a page can't be reached or is behind a paywall, write "manual check needed". Never assume a source is unchanged.
3. **Compare.** For each change found, list the affected rule numbers in `docs/clinical-rules.md`, the current value, the new guideline value and the exact citation with a link. Mark details that come only from a summary or news report as *to verify*.
4. **Write the check report** in this folder as `YYYY-MM-DD.md`, using the template below. Write one even when nothing changed.
5. **Update the record of checks.** In `config/clinical-rules.json`, set `last_checked` (and `newest_found` if it changed) for each source checked. Then run `node config/check-clinical-rules.mjs`.
6. **If something affects a rule**, draft the change on a new branch. Edit `docs/clinical-rules.md`: add the change as **[new]**, put a note next to any **Decided** rule it touches without changing that rule, and add a question in section 17. Mirror it in `config/clinical-rules.json` with status `proposed`, and raise the minor version number (for example 0.3 → 0.4). Run the check script. Open a pull request titled "Guideline update YYYY-MM-DD: needs doctor sign-off". Don't merge it.
7. **If it is an urgent safety notice (18.4)**, tell the clinical owner within 1 working day, in plain language: what changed, which patients it affects, and the proposal.
8. **Tell the clinical owner** in plain language: what was checked, what changed, what needs a decision, and the links.

## Never

- Change a **Decided** rule, or mark anything approved.
- Take dosing guidance into the app (clinical rules 16.1).
- Copy copyrighted guideline text or tables into the repository beyond short quotations with a citation. Licensed scoring tables (for example the IDRS, 11.4) stay out.
- Put patient data in a check report.

## Check report template

```markdown
# Guideline check YYYY-MM-DD

Checked by: (scheduled task / name)
Rules version in use: (from config/clinical-rules.json)

| Source | Edition in use | Newest found | Changed? | Link |
|---|---|---|---|---|

## Changes that affect rules
| Change | Rules | Current value | Guideline value | Proposal | Verified against full text? |
|---|---|---|---|---|---|

## Manual check needed
- (sources that couldn't be read, and why)

## Urgent safety notices
- (none, or the notice and the date the clinical owner was told)
```
