# DD254 Interactive v3.4.0 - The tool's own dropdown, and No 18f on templates

18 December 2026. Internal Tool v2.191. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| Every type-to-pick field opens the tool's own dropdown: the whole list on a click, narrowed to entries containing what is typed | A CAGE, requester or location is found from any part of it, the same way in every browser, and picked with the mouse or keyboard | The lists are filled by the same code as before; a pick fires the field's own handlers, so it fills the form exactly as a native pick did |
| The requester e-mail list shows and searches each requester's name | A requester is found by name as well as by address | Picking still fills the name only from the requester record on file |
| No 18f box on DD-254 templates and Contract Types | A template no longer has to carry a named 18f addressee who may move on; DD-254s built from it start with 18f empty | Applies only when the template is applied; 18f typed on the form afterwards stands |
| A numeric CAGE or an empty library entry no longer empties every list | The CAGE search keeps working after a spreadsheet import that stored a CAGE as a number | Such entries are skipped, not deleted; library indices are unchanged |
| The four lists in the template block editor have accessible names | Screen readers announce what each list is for | Found and fixed in this release's axe sweep |

## Why

The owner, 17 December 2026: "all the drop-down windows from the templates
no longer function", then "if I typed in A, it would bring up everyone that
had A in their email address, and I could just select that. The same thing
with the drop-down menu for the cage codes." The code that fills these lists
is unchanged from v3.1.0 to v3.3.1, and in a scripted check of v3.3.1 every
pick filled the form. What changed is outside the tool: the browser's own
suggestion popup decides when it opens and what it matches. The owner chose
the tool's own dropdown for every type-to-pick field.

The same day: "could there be a way to, within the contract template and the
dd254 template, to have an 18F box where you can check it and there's no fill
and it doesn't check it on the form and it doesn't fill out a name?" The
owner chose that it clears 18f whatever put it there, and acts whenever the
template is applied.

## Verification

- **1854 assertions, 0 failures** on the stamped build: 12 new in section
  185, all of which fail or throw on v3.3.1. One older test, which counts the
  template editor's checkboxes, now counts the No 18f box apart from the
  selection boxes.
- Driven in the browser on the working build with synthetic data: the CAGE
  search opens on a click, narrows to "04", and Down and Enter fill Items 6a
  and 6b; the requester e-mail list narrows on "row" and a click fills the
  first and last name; a DD-254 with 18f ticked and a stale name has 18f
  unticked and blank after a No 18f Contract Type is applied; the editor's
  No 18f box unticks, blanks and locks the template's 18f.
- **axe-core 4.10.3 in headless Chrome**, WCAG 2.0/2.1 A and AA, on the demo:
  0 WCAG violations and no contrast failures in 52 states - the 40 standard
  states (dashboard, Settings, every form step, light and dark, and twenty
  dialogs), the 6 variant states added for v3.3.1, and 6 new ones: the
  requester dropdown open in the create dialog, the CAGE dropdown open on the
  form, and the DD-254 template editor open on a row with No 18f ticked, each
  in light and dark. The first run of that last state found the four unnamed
  lists in the block editor (select-name); they were named and the run
  repeated. They predate v3.4.0: no earlier sweep opened a template's blocks.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib
  is the unmodified upstream release; both builds pass the native-browser
  smoke test.

## Limits

- The dropdown shows at most 200 entries and says how many more there are;
  typing narrows it.
- No 18f does not act on DD-254s already built from the template until the
  template is applied to them again.
- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
