# DD254 Interactive v3.2.1 - Contract numbers in the e-mail, template screen, copies without 18f, usability fixes

8 December 2026. Internal Tool v2.186. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| `{contract}` in the issuance e-mail wording is "2a - 2b" (2c when there is no 2b), several joined with AND | The recipient sees prime and subcontract numbers together, for every DD-254 in the e-mail | Built-in wording (boxes blank) unchanged; the same pair is listed once |
| New `{order}` field | The task order can be placed where the office wants it | It left `{contract}`, so a subject using only `{contract}` no longer shows the order |
| Template Language screen: group headed by the prime contract number alone, a rule between groups | One prime contract's templates can be told from the next at a glance | Display only; stored template names are not changed |
| A new task-order template is named "order type, number, prime number" | The name no longer repeats the prime number twice | New templates only |
| A copy never carries Item 18f | No copy goes out addressed to the original's extra recipient | Items 18a to 18e, Revisions, Finals and new DD-254s from a template unchanged |
| `uiAlert` defined | Seventeen messages that never appeared now do; six actions that stopped with an error now finish | The OK-only form of the dialog the tool already uses |
| Success messages as a notice, not a blocking alert | Restore, recount, import and upload no longer stop the work | Errors and refusals still block; the notice stays until dismissed |
| Dashboard returns to the DD-254 just left | No hunting for the card again in a long list | Nothing moves if another view or draft took over |
| Dialogs taller than the window scroll inside | Create and Cancel are always reachable | CSS only |
| Top bar on one row; template libraries fit a narrow window | Less scrolling on a small screen | CSS only |
| Step changes and check counts announced politely | A screen reader says where you are, and stops interrupting on each keystroke | The panels keep their content; counts are spoken once after they settle |

## Why

**The owner's requests (8 December).** "2a number and then 2b or 2c number and
it needs to have multiples", with the example "1234 - 5678 AND 2345 - 6789";
"there should be a line that separates template VS template when it's a prime
template"; "a template should just be named (Prime contract number) or (Task
order and Prime contract Number)"; and "stop 18f from copying when a contract
is copied". The owner then decided: existing templates are not renamed; the
subject stays editable in Settings and the built-in wording is left alone;
the 2a field stays in each template row.

**The usability items** came from a review of the dashboard, a new draft,
the eight steps and Settings at 1366 and 768 pixels wide, in both themes, and
from reading the code for blocking dialogs and live regions. Each was a
small, separate change with its own tests.

**The `uiAlert` defect.** The function was called 27 times and had never been
defined in any build; the regression suite stubbed it, which hid the gap. Ten
calls fell back to the browser alert. Seventeen showed nothing. Six threw an
error, one of them part-way through issuing a SAP subcontract with the
subcontractor signature outstanding. The owner approved the fix. The suite
still stubs it at start-up so that tests do not wait on a dialog, and
section 175 drives the real one.

## Verification

- **1805 assertions, 0 failures**: 27 new in sections 169 to 179. Three older
  tests were restated because the behaviour they read changed on purpose
  (the recount result is a notice; a copy rebuilt from a template has no
  18f; `{contract}` is the 2a and 2b pair).
- **axe-core 4.10 in headless Chrome**, WCAG 2.0/2.1 A and AA, on the demo:
  the same 40 states as v3.2.0 (dashboard, Settings, form steps 0-7 in light
  and dark, 20 dialogs); 0 WCAG violations.
- Keyboard checked with real key presses in Chrome for each item that moves
  the focus: the notice and its dismissal, the dialog cap, the top bar and
  template rows at 768, and the return to the dashboard.
- The copy path was driven in Chrome: a copy rebuilt from a template that
  names an 18f addressee has none when saved, reopened and saved again; the
  original and the template keep theirs.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib
  is the unmodified upstream release; both builds pass the native-browser
  smoke test.

## Limits

- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
- An office that already uses `{contract}` in its own subject will see the
  new "2a - 2b" form, without the task order, from this release. Add
  `{order}` to the wording to keep the order in.
- Existing task-order templates keep their stored names; only new ones get
  the shorter name.
- At 768 pixels a wrapped Facility template row sits below the column
  headings' positions, as Performance rows already do, and long labels are
  still cut off at that width.
- About ninety error and refusal messages still use the browser's own
  blocking alert.
- Not changed, waiting on the owner: an Undo in place of the confirm when a
  hold or distribution record is deleted, and the backup reminder counting an
  open-and-leave with no edit as a change.
