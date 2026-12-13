# DD254 Interactive v3.3.1 - A template saved from a form records its Item 1b

13 December 2026. Internal Tool v2.190. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| Save this language template records the form's Item 1b with its Item 1a | A template saved from a form is filed as the variant for that pair, with no second step to set Item 1b on its row | An Item 1b with no Item 1a, or above it, is not recorded |
| Capture from form into a plain template records the form's pair | The same, for wording captured into an existing plain template | A template that already has its own Item 1a keeps its pair |

Nothing else changes: the DD-254 form, its rules, every export and every
stored field are those of v3.3.0.

## Why

v3.3.0 left one question open: whether a template saved from a form should
record the form's Item 1b as well as its Item 1a. The owner answered on
13 December 2026: "yes, have Save template record Item 1b too".

Both actions read the form through one function, `ctCaptureData`, which has
recorded Item 1a since v2.14.0. It now records Item 1b beside it. That alone
would have let **Capture from form** move a template that is already a
variant (its Item 1a set on its row) part-way to another pair, so capture
into such a template keeps the template's pair and replaces only its wording.

## Verification

- **1842 assertions, 0 failures**: 3 new in section 184. All three fail on
  v3.3.0. No older test was changed.
- Driven in the browser on the working build: a form at Secret / None saved
  with **Save this language template** appears in the template library as a
  Secret (red) row tagged "1a Secret · 1b None", with no console errors.
- **axe-core 4.10.3 in headless Chrome**, WCAG 2.0/2.1 A and AA, on the demo:
  0 WCAG violations in the same 40 states as v3.2.3 (v3.2.3's demo, rerun
  the same day, also 0). Six further states cover the v3.3.0 colours: the
  Contract Types editor, the DD-254 templates editor and the create dialog
  with a variant picked, each in light and dark: 0 WCAG violations, and text
  contrast on the coloured rows passes. In that extended run, with the
  template editor left open behind it, axe also flagged the Compare
  dialog's scrolling panel as not reachable by keyboard
  (scrollable-region-focusable); in the standard run, where the editor is
  closed, it passes. Not changed in this release.
- **Correction to v3.3.0.** No axe sweep was run for v3.3.0, but its ISSM
  brief carried the developer statement with v3.3.0's number in it. That
  statement now holds for v3.3.1, which was swept as above.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib
  is the unmodified upstream release; both builds pass the native-browser
  smoke test.

## Limits

- Templates saved from a form under v3.3.0 keep "any Item 1b". Set Item 1b on
  their rows if they are for one safeguarding level.
- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
