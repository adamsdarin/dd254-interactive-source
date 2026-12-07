# DD254 Interactive v3.1.0 - The interface redrawn

7 December 2026. Internal Tool v2.184. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| One palette, type scale and icon set | Less to read past: status colour means status, and a button looks like a button | Text contrast measured at 4.5:1 or better in both themes; icons are inline SVG, hidden from screen readers |
| Dark theme with the form on light paper | The form reads the same in either theme and matches what prints | The theme sheet stays inside `@media screen`; print and exports untouched |
| Layout switch, progress and "Show all instructions" in the section list | The controls for moving through the form are in one place | The switch marks which layout is on; the setting in Settings still agrees |
| Instruction panels closed until asked for | A section opens on its fields, not on a page of guidance | One button opens every panel; guide search still finds any of them |
| Previous / Next under the form | No scrolling back up to move on | Same functions as the buttons above |
| Counts on the Cross-checks tab and the Checks button | What is outstanding is visible from any tab | The count is also given in words for a screen reader |
| Right panel as a drawer below 1180 px | The form keeps the full width on a small window | Escape or a click beside it closes it; the button says whether it is open |
| Status tiles are the filters; totals are figures | Nothing that is not a button looks like one | Tile wording and order unchanged |
| Delete inside the card menu | A destructive action is no longer beside Open | Still asks first; same function |
| Template library breadcrumb, switcher and Import / Export menu | One toolbar row instead of two; moving between libraries without going back | Leaving a library still saves first |

## Why

**The owner's direction.** A crisp, calm, modern workspace, reviewed as a
draft first. The owner chose navy and slate, a form that stays on light paper
in the dark theme with the grey frame removed, and instruction panels that
start closed with one control to open them all, then approved the draft for
release.

**Appearance only.** No stored field, storage key in use, validation rule,
rule wording, approval hold, export or backup format changed. Every id,
handler and class the tests or the code read is kept, so the suite that
passed on v3.0.2 passes here with one assertion restated.

**Still one offline file.** The icons are an inline sprite and the fonts are
the system's. The content security policy is unchanged and nothing loads from
outside the file.

## Verification

- **1747 assertions, 0 failures**; 17 are new (section 166) and one was
  restated: the layout switch now holds both layouts' names, so the test
  reads the one marked on. The 17 new assertions all fail against v3.0.2.
- Text contrast was measured in headless Chrome on the dashboard, the whole
  form with every instruction panel open, the Language and Guides tabs,
  Settings, a template library, the drawer and the welcome screen, in both
  themes: no text below 4.5:1.
- Twenty-seven screens were photographed before and after at 1440 and 1024
  pixels wide with fictional data.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib
  is the unmodified upstream release; both builds pass the native-browser
  smoke test.

## Limits

- The browser's Print of the working form is about 0.2% longer than in
  v3.0.2, because fields have slightly more padding and that styling is not
  limited to the screen. The official PDF export does not use it.
- The quiet pickers on a dashboard card have a border below 3:1 until pointed
  at or focused; their text meets 4.5:1.
- The drawer does not trap focus: Tab can leave it while it is open.
- On a wide window the notice's sentence about autosave is cut short with an
  ellipsis; the full sentence is in its tooltip and shows whole below 1180
  pixels. The required drafting-aid and UNCLASSIFIED or CUI wording is never
  cut.
- The Language tab carries no count. Column names appear only over libraries
  whose rows fit on one line.
- Four marks are still characters rather than drawn icons because tests read
  them: the CUI lock, the attachment clip, the backup warning and the
  countersigned tick. Badges, dialogs and exported reports were not restyled.
- `dd254_seen_steps` is no longer written or read. A value left by an earlier
  version is ignored and harmless.
- The manual and the reference guide describe the controls; any picture of
  the old screens elsewhere needs retaking.
