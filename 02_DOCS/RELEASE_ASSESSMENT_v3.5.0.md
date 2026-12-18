# DD254 Interactive v3.5.0 - The batch check, and a stop on an old action date

18 December 2026. Internal Tool v2.192. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| Batching requests checks whether two or more flow up to the same prime contract, or are covered by the prime's Issued DD-254 | One DD-254 is issued where two would have been, without comparing contract numbers by hand | Nothing is cancelled until the preparer presses the button; the reason is recorded on the card and in the audit log |
| A task order's recorded coverage decides whether it is flagged | An order set to have its own DD-254 is never offered for cancelling | Coverage not recorded is flagged and labelled so |
| The batch header keeps a warning until the overlap is resolved | The check can be reopened after "Leave them" | Only open requests (Draft, Blocked, Ready to sign) can be cancelled |
| An action date earlier than today is a blocking finding, with "set to today" beside it | A DD-254 drafted weeks ago is not issued with the day it was started | Can be set aside with a reason where the earlier date is deliberate; a Revision's 3a (the Original's date) is never checked |
| The date is read from the record when the status changes, and on the dashboard card | A draft saved clean weeks ago is still stopped at Ready to sign, Issued and bulk issue | Issued, Cancelled and Skipped DD-254s are never flagged |

## Why

The owner, 18 December 2026: "when I batch a batch of 254s, it would be nice
if there was a way that it would validate if the task order's reference flow
up to the same prime contract. So that way I only issue 1 254 instead of 2."
The owner chose to be warned and offered the cancellation, to follow each
order's recorded coverage, and to count the prime's Issued DD-254 outside the
batch.

The same day: "sometimes 254s are, the workflow is started, and once it's in
draft, and it sits in draft for a week or two, there needs to be a stop that
comes out if, the current day is October 18th, but the original date in that
workflow is like September 26th." The owner chose the action date of the
stage, any earlier day, and a blocking finding that can be updated or set
aside.

## Verification

- **1873 assertions, 0 failures** on the stamped build: 10 new in section 186
  (batch check), 9 of which fail on v3.4.0 (the tenth checks that a batch
  with no shared prime raises nothing, true of both builds); 9 new in section
  187 (date stop), all of which fail on v3.4.0. Two older fixtures that built
  a "complete" form with a fixed past date (2026-03-15, and a Revision dated
  2026-01-01) now use today's date, as a complete form must.
- Driven in the browser with synthetic data: four requests batched, the prime
  and an order under its DD-254 flagged, an order with its own DD-254 listed
  as needing its own; cancelling the ticked order recorded its reason and
  removed the header warning. A draft dated 2026-09-26 showed the card badge,
  was refused Ready to sign with the reason, and "set to today" in Checks
  changed the date, cleared the finding and saved. The demo's twelve records
  raise neither check.
- **axe-core 4.10.3 in headless Chrome**, WCAG 2.0/2.1 A and AA, on the demo:
  0 WCAG violations and no contrast failures in 58 states - the 52 of v3.4.0
  and 3 new ones in light and dark: the dashboard with the batch-check badge
  and old-date card badges, the batch-check dialog, and Checks showing the
  old-date finding with "set to today".
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.

## Limits

- Prime contract numbers are compared ignoring case and spaces at either end;
  "W91CRB-26-C-0042" and "W91CRB26C0042" are different numbers to the check.
- The batch check uses the order coverage recorded on the template screen; an
  order not recorded there is flagged as "coverage not recorded".
- "Today" is the computer's own date.
- The validation override on a card lets a request past the date stop, as it
  does every other finding.
- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
