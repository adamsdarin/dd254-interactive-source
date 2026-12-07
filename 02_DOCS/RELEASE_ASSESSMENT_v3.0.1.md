# DD254 Interactive v3.0.1 - Stacked dashboard cards, larger new-draft buttons

7 December 2026. Internal Tool v2.182. Single HTML file; existing browser storage.

A patch to v3.0.0's dashboard, asked for by the owner the day it was published.
Design only: no behaviour, storage, rule or export changed.

## Changes and user benefit

| Change | Concrete effect | Safeguard |
| --- | --- | --- |
| Dashboard cards stacked one per row at full width, as in v2.28.0 | DD-254s are read down one list instead of across two columns; a card's status, contract type, template and requestor e-mail sit on one line | Same `#dashCards .dash-grid` container and card markup; revisions stay indented under their parent and day headings span the list |
| New Solicitation and Original (no solicitation) enlarged: 15px semibold, 42px tall | The two ways to start a DD-254 are the most prominent controls on the dashboard | Same buttons and the same `dashNewDraft('sol')` / `dashNewDraft('orig')` handlers; only a class was added |
| Search box's starting width 220px to 200px | The toolbar, Manage included, still fits on one line at 1280 pixels and wider | The box still grows to its 320px maximum when there is room |

## Why

**The owner's requests,** on seeing v3.0.0: "these shouldn't appear side by
side, they should be stacked on top of each other", and "The New Original and
New solicitation buttons should also be larger."

**Side by side came from the redesign.** v3.0.0 laid the cards out as a grid
of 360-pixel columns, which put two cards side by side at common widths.
v2.28.0 had listed them one per row. The grid is now a single column, so the
rule that made day headings, batches and the empty state span the grid's
columns had nothing left to do and was removed.

**The search box gave up 20 pixels.** At their new size the two buttons pushed
Manage onto a second line of the toolbar at 1440 pixels. Trimming the buttons'
side padding to 16px and starting the search box at 200px instead of 220px
keeps the toolbar on one line at 1280 and 1440 pixels.

## Verification

- **The builds differ from v3.0.0 only where intended:** the title and the two
  version constants, three dashboard CSS rules, one comment, and a class on
  each of the two buttons. No script changed, so every export is v3.0.0's
  apart from the release name the CO package prints.
- **1721 assertions, 0 failures,** none added or restated: no test pinned the
  card grid or the buttons' size.
- Measured in Chrome on the demo at 1440, 1280 and 1024 pixels wide: the
  dashboard grid is a single column, each card is the full list width, and
  both buttons are 42px tall at 15px, weight 600. Screenshots were taken in
  the light and dark themes.
- Script blocks 21/21 parse; both builds pass the native-browser smoke test;
  check_scripts, check_release_tools, check_documentation, check_manifest and
  verify_pdflib pass.

## Limits

- At 1024 pixels wide the toolbar wraps and Manage moves to a second line.
- The manual's dashboard description did not mention the card layout or the
  buttons' size, so only its change list was updated.
