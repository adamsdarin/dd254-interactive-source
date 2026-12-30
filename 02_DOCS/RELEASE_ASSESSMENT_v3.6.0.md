# DD254 Interactive v3.6.0 - Several task orders on one DD-254

30 December 2026. Internal Tool v2.196. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| A DD-254 can be for several task orders, BPAs or delivery orders, and Item 13 names each with its type | One DD-254 in place of several, with no typing in Item 13 | One order reads exactly as before; the line is rewritten where it stands, never added twice |
| The create dialog offers a DD-254 that already covers the work | The duplicate is never made | Offered only on the same prime contract and the same subcontract or solicitation number, and never a solicitation for an award; it names another requester; it can be ignored |
| The batch check adds the cancelled requests' orders to the DD-254 kept | The kept DD-254 names all the work it covers | A box the user can untick; unticked from the start for an Issued DD-254 |
| Cards, names, search, e-mail fields, file names and the revision summary show every order | The order can be found by any of its numbers | A copy starts with no order; a template does not replace a list |
| Hold batch and Release batch reach an open Revision or Final | One reason holds all the open work in the batch | Nothing Issued, Cancelled or Skipped is touched; another hold on the same DD-254 keeps it Blocked |
| **Select** ticks one batch and nothing else | No need to clear the selection first | Bulk issuance still shows every DD-254 before anything is issued |
| A ticked distribution row must say who was sent the DD-254 | The log needs no correcting later | Nothing is issued or recorded until the row is filled in or unticked; **Skip for now** and **log later** still work |

## Why

The owner, 29 December 2026: "in the workflow we allow someone to add multiple
task orders to a dd-254 and the batch check is a secondary check". Offered a
Revision for a DD-254 already issued, the owner chose otherwise: "I don't want
the copy to spawn, I want the text up here in Block 13."

The DD Form 254 Instructions (April 2018), Item 2, put other contract-related
numbers, a task order among them, in Item 13 with a description or explanation
for each. That is why the line gives each order's type when there are several.

The batch hold, **Select** and distribution faults were found while reviewing
the manual for v3.5.3. The owner, 30 December 2026: "make the three fixes".

## Verification

- **1927 assertions, 0 failures** on the stamped build. Section 189 of the suite
  covers the task orders and section 190 the three fixes. Nine of the ten tests
  in section 190 fail on the build as it was before the fixes; the tenth checks
  what already worked.
- The change was driven in Chrome as a preparer would use it: create with three
  orders, add and remove on the form, reopen, add to an existing DD-254, combine
  in the batch check, and add to an Issued one. 24 checks, no script errors. The
  three fixes were driven the same way in both themes: another 24 checks.
- The axe-core rules for WCAG 2.0 and 2.1 A and AA were run in Chrome over the
  screens that changed, in both themes: the create dialog, form step 1, the
  dashboard cards, the batch check, a batch on hold and both issuance windows.
  They found nothing in the new controls.
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.

## Limits

- An Issued DD-254 can be changed, as before. Adding an order to it changes the
  record on the dashboard, not the copy the contractor holds. The dialog says
  so; the form does not.
- Do not open a DD-254 that has several orders in an earlier version. v3.5.3
  adds a second line to Item 13 for the first order and, when it saves, drops
  the others from the order fields.
- The classification banner on the form is hard to read in the dark theme
  (white on light green, contrast 1.82 to 1 where 4.5 is required). v3.5.3 has
  the same fault. It is not fixed here.
- A Revision or Final started after its batch was put on hold is not held.
  **Select** ticks a batch's Originals and Solicitations, not a later Revision.
- Distribution rows recorded blank by an earlier version stay as they are.
- Four findings listed under Limits in [v3.5.3](RELEASE_ASSESSMENT_v3.5.3.md)
  still stand: the count of DD-254s issued for a requester rises only on bulk
  issuance; an Item 15 of No with 10f ticked is always an error; a cancelled
  Revision's number can come up again; and two labels describe the e-mail lines
  less exactly than the manual.
- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
