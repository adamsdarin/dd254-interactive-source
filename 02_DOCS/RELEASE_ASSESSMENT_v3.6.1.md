# DD254 Interactive v3.6.1 - Four SAP rules say what their authority says

30 December 2026. Internal Tool v2.197. Single HTML file; existing browser storage.

## Changes and user benefit

| Rule | Before | Now | Authority |
| --- | --- | --- | --- |
| Item 15 when 10f (SAP) is ticked | Item 15 at No was always an error | A warning: Yes for a carve-out, a note in Item 13 if DCSA keeps cognizance | DD Form 254 Instructions, Item 10f(4) and (5) |
| Collateral information in a SAP contract | Applied to every SAP | Applies to an acknowledged SAP | DoDM 5205.07, 4.4.d |
| Subcontractor signature | Cited 10.1.d for "before any classified access" | 10.1.d for the signature; 13.2.a.(4) for holding SAP access | DoDM 5205.07, 10.1.d and 13.2.a.(4) |
| SAP addendum | Always "classified" | Required; whether it must be classified is shown as a conflict, for the PSM or PSO to settle | DoDM 5205.07, 10.1.a.(1) and 10.1.c; DoDI 5205.11, 5.5.b |

The built-in 10f wording for Item 13 follows the same corrections. The rule
catalog now shows the current edition of each of its six baseline authorities.

## Why

The owner asked for the baseline editions to be checked, and then for the rules
that did not match their source to be fixed. All six editions are current. The
Item 15 error was already listed under Limits in the v3.5.3 assessment.
These fixes were first built as v3.5.4 on v3.5.3. v3.6.0 was released before
them, so they ship on top of it, and v3.5.4 was never released.

The Item 15 finding is a warning rather than an error because the tool cannot
tell a carve-out from a SAP where DCSA keeps cognizance. A DD-254 for either
one can now be issued without setting an error aside.

## Verification

- **1,934 assertions, 0 failures**, 7 of them new in section 191. One older
  test pinned the Item 15 error and now pins the warning. On the released
  v3.6.0 build that test and 5 of the 7 new tests fail, as they should; the
  other two (a carve-out marked Yes, and SCI still requiring Item 15) pass on
  both builds.
- The build differs from v3.6.0 only in the version strings and the lines that
  carry these four rules.
- Editions were read from eCFR and the WHS issuances and forms pages on 29
  December 2026. The instructions PDF there is byte-identical to the copy in an
  approved library release.
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.
- The axe-core runs recorded for v3.5.2 and v3.6.0 were not repeated: no
  control or layout changed.

## Limits

- Only these SAP rules were read against their source. The other claims in the
  rule catalog were not re-read.
- DoDI 5205.11 5.5.b also says new DD Forms 254 for acknowledged DoD SAPs are
  marked CUI and processed through NCCS, and 3.2.j has DoD Components that use
  DCSA for this oversight name another cognizant security office by July 2029.
  The tool applies neither.
- A carve-out with Item 15 left at No is now a warning, not a stop.
- Wording already in a DD-254, or a 10f entry the user edited, is not changed.
- Because the version number changes, the tool recounts every draft's errors
  and warnings once, the first time it loads, as after any update.
- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
