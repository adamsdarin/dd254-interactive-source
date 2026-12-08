# DD254 Interactive v3.2.0 - E-mail wording, spawned dates, Section 508

7 December 2026. Internal Tool v2.185. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| Issuance e-mail subject and message in Settings | The office's own wording on every issuance e-mail, without retyping | Blank = built-in wording; CUI marking and attachment list still automatic; changes audited |
| Subject built from the DD-254s being issued | The recipient sees which workflow and stage at a glance | Each distinct value listed once; unknown fields left as typed |
| Spawned DD-254 dated the day it was made | A new Revision no longer sorts under its parent's old date | Display and grouping only; stored dates unchanged |
| Item 10/11 tiles keyboard-operable through their own checkbox | Keyboard and screen-reader users can complete Items 10 and 11 | The tile handler still toggles exactly once |
| Dialogs announced, focused, Tab kept inside, focus returned | Dialogs usable without a mouse | Never overrides a dialog's own role, name or Tab handling |
| Clickable badges and chips reachable by Tab | NISS, distribution and backup status open from the keyboard | Only elements with no interactive children |
| Missing names added; landmarks and heading levels | Every control announced by name | Attributes only |
| HTML editions of the three reports | Reports readable with assistive technology | PDFs unchanged and still offered |

## Why

**The owner's requests.** The e-mail wording and dates came from the owner
("subject and body editable in Settings", "Current Date - Original/Solicitation
date"). Asked whether the tool meets Section 508, the owner said "yes, fix them
and use HTML versions for the PDFs", then "can you confirm 508 compliance
first?" before release.

**Why HTML beside the PDFs.** The PDFs are drawn by pdf-lib, which writes no
tags, so a screen reader cannot follow their tables. An HTML file with real
headings and table headers can be read, and it needs nothing new in the file.

## Verification

- **1778 assertions, 0 failures**: 11 new in section 167, 20 in section 168.
  Five older tests were restated because the text or markup they read changed
  (two on the status tiles' text, the SAP subcontract rows now being row
  headers, the review package menu, and section 84's tile focus).
- **axe-core 4.10 in headless Chrome**, WCAG 2.0/2.1 A and AA plus best
  practice, on the demo: 40 states (dashboard, Settings, form steps 0-7 in
  light and dark, 20 dialogs). Every element axe could not measure for
  contrast was measured directly, with placeholders and badge text. Three
  failures found and fixed before release (distribution dialog rows unnamed,
  a tab panel on an `aside`, the e-mail preview at 1.15:1 in dark mode);
  0 WCAG violations remain. The three HTML reports: 0 violations.
- Lighthouse accessibility 100 on the dashboard, form and Settings, and on
  each HTML report.
- Keyboard checked by hand in Chrome: tiles, radios, badge to dialog and back,
  Tab trapped in a dialog, Escape returning focus.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib is
  the unmodified upstream release; both builds pass the native-browser smoke
  test.

## Limits

- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR. Automated
  rules cover only part of WCAG.
- Best-practice findings left: some dashboard card controls are named only by
  their tooltip, the dashboard and Settings have no level-one heading, and
  the classification banners sit outside a landmark. None is a WCAG failure.
- The PDF reports remain untagged; use the HTML editions with assistive
  technology.
- The right-panel drawer below 1180px still does not trap focus (from v3.1.0).
