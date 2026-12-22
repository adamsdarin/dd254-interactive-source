# DD254 Interactive v3.5.2 - The batch check finds task orders under the same prime's DD-254

22 December 2026. Internal Tool v2.194. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| Two task orders under one prime's DD-254, on the same subcontract or solicitation number, are flagged | One DD-254 is issued instead of two | Nothing is cancelled until the preparer presses the button |
| A request for the prime contract itself counts as the prime's DD-254, and is kept by default | The DD-254 the orders run under is the one kept | The preparer can choose another |
| An order with its own DD-254 (coverage, or the box beside Item 2) matches only the same order | Orders that need their own DD-254 are not flagged | Read from the template screen and the form |

## Why

The owner, 21 December 2026: "I had 4 solicitations, 2 of which were task
orders that flowed on the prime dd254 ... there should have been a warning
going up saying, hey, these 2 task orders flow up the same 254, but that did
not transpire. Did the batching logic regarding cross-checking only get applied
to one type of 254?"

It did not: the check reads Solicitations and Originals alike. v3.5.1 required
the same task order number, so different orders under one prime never matched.
Asked whether the subcontract or solicitation number must still be the same,
the owner chose to require it; the task orders may differ.

## Verification

- **1896 assertions, 0 failures** on the stamped build. Section 186 (batch
  check) has 21 tests, 7 of which fail on v3.5.1, including four
  Solicitations and four Originals made through the create window, two of them
  task orders under one prime, batched together.
- Driven in the browser with synthetic data: four solicitations, two for task
  orders 0007 and 0008 under one prime on one solicitation number; batching
  them warned about those two and listed neither of the others.
- **axe-core 4.10.3 in headless Chrome**, WCAG 2.0/2.1 A and AA, on the demo:
  0 WCAG violations and no contrast failures in 64 states, with the batch check
  now holding a set of two different task orders under the prime.
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.

## Limits

- Numbers are compared ignoring case and spaces at either end, not
  punctuation: FA8750-26-C-0100 and FA875026C0100 are different contracts.
- An order's coverage is read from the template screen; an order never
  recorded there follows the box beside Item 2 on each DD-254.
- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
