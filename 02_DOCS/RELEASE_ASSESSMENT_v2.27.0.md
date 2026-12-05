# DD254 Interactive v2.27.0 - Item 13 rules

5 December 2026. Internal Tool v2.179. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| Item 13 rules in Settings: must contain / must not contain, by stage | Solicitation wording left on an award, or award wording missing, is caught on the form instead of in review | Plain phrase match anyone can read; a half-written rule checks nothing |
| Severity per rule | Advisory checks stay advisory; the ones that matter hold the DD-254 | Blocking rules use the ordinary set-aside, with a reason |
| Stage read from the record | Rules apply to what the DD-254 is, not to what its fields suggest | Falls back to the form's own solicitation marking and Item 3 |

## Why

**The owner's request.** After a draft of templated standard language with
fill-in fields and variants was shown and declined, the owner asked instead
for "custom warnings for text in block 13 based on something be a
solicitation vs original defined within the settings". Asked how, the owner
chose both kinds of rule, severity per rule, and all four stages.

**A phrase, not a pattern.** A rule is a piece of wording and a direction.
Regular expressions would say more, but a rule the whole office can read and
check by eye is worth more than one only its author understands.

**The message names the rule and the stage, nothing else.** Set-asides are
keyed on the finding's text, so the text depends only on the rule and the
stage: a reason stays attached while the surrounding wording is edited.

**Logged.** A blocking rule decides what holds a DD-254 at Draft, so every
change to a rule is written to the audit log.

## Verification

- **1707 assertions, 0 failures**; ten are new (section 163) and none was
  restated.
- The Settings editor and the finding it raises on an Original were
  photographed in headless Chrome with fictional data.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib is
  the unmodified upstream release; both builds pass the native-browser smoke
  test.

## Limits

- Rules check Item 13 only.
- Matching is a phrase search: a rule cannot say "one of these phrases".
- Rules are settings in this browser; they reach another machine through a
  Full Backup restore.
