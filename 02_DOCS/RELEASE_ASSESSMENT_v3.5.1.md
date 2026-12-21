# DD254 Interactive v3.5.1 - Contacts required before issuing, and the batch check's matching rule

21 December 2026. Internal Tool v2.193. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| Settings chooses which contacts must have an address before a DD-254 is issued; the Item 8 FSO starts not required | A DD-254 is no longer held for an address the form does not ask for | The other four contacts still stop an issue, as before; each change is logged |
| A contact that is not required and has no address is named in the issuance window | The preparer sees who the e-mail will not reach without being stopped | Written to the audit log as `issued-without-contact` |
| The stop message says where the setting is | No search for why bulk issue stopped | Still issues nothing until every selected DD-254 passes |
| The batch check flags requests only when prime contract, task order and subcontract or solicitation number all match | Requests that need their own DD-254 are no longer flagged | Nothing is cancelled until the preparer presses the button |

## Why

The owner, 21 December 2026, on a bulk issue stopped by "no address for Item 8
FSO": "That isn't required, right? That might be a best practice, but it's not
required for issuance ... make it a setting ... these contacts must be recorded
in order for issuance. Then you select which contacts you require."

The DD Form 254 Instructions agree. Item 8 asks for the location, the CAGE code
and the cognizant security office. Item 18 lists, at a minimum, DCSA, the
contractor FSO, the subcontractor FSO if applicable, the GCA points of contact
and every office checked for distribution; an Item 8 FSO is not among them.

The same day, on the batch check: "they should have the same task order number
and the same subcontractor solicitation number, while also the task order
should flow up to the same prime contract."

## Verification

- **1891 assertions, 0 failures** on the stamped build: 12 new in section 188
  (required contacts), 11 of which fail on v3.5.0; section 186 (batch check)
  rewritten for the new rule, 16 tests in place of 10. The older test that an
  Item 8 location is reported by name now turns that contact on first, and a
  stand-in recipient list in the SAP test gained the new field.
- Driven in the browser with synthetic data: two DD-254s, one with no Item 8
  FSO address, were bulk issued; the window named the missing contact. Of six
  requests under one prime contract, only the two sharing a task order and a
  subcontract number were flagged.
- **axe-core 4.10.3 in headless Chrome**, WCAG 2.0/2.1 A and AA, on the demo:
  0 WCAG violations and no contrast failures in 64 states - the 58 of v3.5.0,
  the batch check now on two requests that match, and 3 new ones in light and
  dark: both issuance windows naming a contact with no address, and Settings
  with no contact required.
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.

## Limits

- The setting is about addresses recorded in the tool. It does not decide who
  a DD-254 must be distributed to; Item 18 and its instructions do.
- The setting is per browser, like the others, and applies to every DD-254. It
  moves to another computer in a Full Backup.
- A saved draft picks up a change to the Item 7 FSO when it is next opened.
- Contract, order, subcontract and solicitation numbers are compared ignoring
  case and spaces at either end, not punctuation.
- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
