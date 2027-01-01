# DD254 Interactive v3.6.3 - Revision numbers, the requester count, and To and CC wording

1 January 2027. Internal Tool v2.199. Single HTML file; existing browser storage.

## Change and user benefit

| Change | Benefit | Safeguard |
| --- | --- | --- |
| A cancelled Revision that was sent keeps its number | Two DD-254s of one contract no longer go out with the same number | One cancelled before it was sent still gives its number back, so the sequence has no gap |
| Bringing back a cancelled Revision whose number was reused is pointed out | The clash is seen before either is issued | It cannot go from Cancelled straight to Issued |
| The requester count rises on a single issue as well as in bulk | The count means what it says | Each DD-254 is counted once, after the issue is saved; backing out counts nothing |
| To and CC wording matches the e-mail | The operator can tell who will get it | The recipients themselves are unchanged |

## Why

All three were found in the review of the v3.5.3 manual and listed under Limits
since. The owner, 1 January 2027: "fix them".

## Verification

- **1,944 assertions, 0 failures** on the stamped build. Section 193 is new (8).
  On v3.6.2, the tests of these faults fail.
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.

## Limits

- DD-254s issued one at a time before this version are not added to the count.
- The tool does not stop an operator typing a revision number already in use.
- The limits listed for [v3.6.1](RELEASE_ASSESSMENT_v3.6.1.md) still apply, and
  so do those of [v3.6.0](RELEASE_ASSESSMENT_v3.6.0.md) except the three above.
