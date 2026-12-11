# DD254 Interactive v3.2.2 - "Reference Item 11(m):", contract and task order paired, Item 13 rules by Item 1a level, 18f from a template

11 December 2026. Internal Tool v2.187. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| Block 13 headings with the item letter in parentheses ("Reference Item 11(m):", "Ref Item 11(m):", "11(m):", "10(e)(1)") satisfy the ticked box | No false "box ticked, nothing in Item 13" warning for the wording offices actually use | Prose cross-references ("Reference Item 11(c) for guidance", "11(m) N/A") still raise nothing |
| The Revision change report splits Item 13 on the same headings, "Item" included | Each item's paragraph is compared with its own, however its heading was spelled | The id is folded (11(m) to 11m), so one item keeps one key across revisions |
| New `{contract-order}` e-mail field: each DD-254's contract number with its own task order | A batch e-mail lists "C1 - TO1, C2 - TO2" with every order beside its contract | A DD-254 with no task order gives its contract number alone |
| Setting: several DD-254s' numbers joined with AND or with commas | "contract 1, contract 2, contract 3" when one e-mail covers a batch | AND stays the default, so existing wording reads as before |
| Item 13 rules: "When Item 1a is" and "Whole words only" | A Secret DD-254 can be warned about Top Secret or Confidential wording in Item 13 | Whole words keep "Secret" from matching "Secretary"; a rule with no level checks every DD-254 as before |
| "+ Add classification-level rules" | The four level rules in one click | Warnings, not blocking; adding twice adds nothing twice; each is an ordinary editable rule |
| A copy takes the 18f its template names | The template's standing 18f addressee is not lost on a copy | The 18f left on the DD-254 being copied still never reaches the copy |

## Why

The owner's corrections to v3.2.1, 11 December 2026: the cross-check "flags
in error if/when a person uses the full word Reference Item (m):"; "it should
allow for contract number - task order number ... When there are multiple it
should allow for contract 1, contract 2, contract 3"; "Settings needs to allow
more options for block 13 monitoring, ex if block 1a is secret, then
confidential or top secret shouldn't appear in block 13"; and on 18f, "it's
not a matter of 18f should never copy over". Asked to choose, the owner
picked: 18f copies when the template has it; a paired `{contract-order}`
field with a Settings choice of AND or commas; the Item 1a condition with a
ready-made set.

The Item 13 reader accepted "11m", "11 m" and "11.m" but never a letter in
parentheses, so the fix is in the reader, not in a configurable trigger word.

## Verification

- **1811 assertions, 0 failures**: 6 new in section 180; two older tests
  restated because the behaviour they read changed on purpose (a copy rebuilt
  from a template takes the template's 18f; the e-mail field list includes
  `{contract-order}`).
- **axe-core 4.10 in headless Chrome**, WCAG 2.0/2.1 A and AA, on the v3.2.2
  demo: the same 40 states as v3.2.1 (dashboard, Settings, form steps 0-7 in
  light and dark, 20 dialogs), plus a manual contrast measurement of every
  node axe could not resolve; 0 WCAG violations. Settings with the new rule
  controls and the ready-made set added: 0 violations in both themes.
- The Item 13 reader was driven in Chrome over the owner's spellings and the
  built-in templates' cross-references.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib
  is the unmodified upstream release; both builds pass the native-browser
  smoke test.

## Limits

- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
- Item 13 rules are a plain phrase search. The ready-made "Secret" rule for a
  Confidential DD-254 also fires on "Top Secret", which is intended; any
  wording an office uses legitimately at another level (for example a quoted
  standard clause) will still warn, and the rule can be edited or removed.
- The level condition reads Item 1a only; Item 1b is not a condition.
- Items 18a to 18e, Revisions, Finals and new DD-254s made from a template
  are unchanged.
