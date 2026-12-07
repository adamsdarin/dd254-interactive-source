# DD254 Interactive v3.0.0 - The SF-328 design

7 December 2026. Internal Tool v2.181. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| SF-328's shell: top bar with Dashboard and Settings, notice line | One set of habits for both tools; Settings is one click from anywhere | Settings is still under Manage too; the drafting-aid and UNCLASSIFIED / CUI notice stays on screen |
| Form in three columns: section list, form, right panel | Errors per section are visible without opening the step | The list reads the same error list as before (`renderWpDots`, `showStep`) |
| Right panel as three tabs: Cross-checks, Language, Guides & checklist | The language column no longer narrows the form; one tab at a time | The tab is not stored, so nothing new is kept in the browser |
| "This DD-254" card replaces the dark header | The draft's versions, SAP flag and classification sit together at the head of the form | Same ids (`#toolVer`, `#releaseVer`, `#sapFlag`, `#clsSel`) and handlers |
| Status counts as large, colour-coded tiles (kept from v2.28.0, on SF-328's card) | Where the work stands is read at a glance, by colour, before reading a card | Same `#dashStatusCounts`, the same counts and the same `dashSetStatusFilter` click and active state |
| SF-328's findings, chips, cards and dialogs | Severity is read from the colour of a rule and a chip, the same as in SF-328 | Rule text, severity and the blocking count are unchanged |
| Dark theme as a token swap | Dialogs and every panel follow the theme | The form itself stays on white, as before, so the screen matches print |
| One stylesheet | Style attributes 1,251 to 303; `!important` 248 to 28, each commented | Computed styles compared element by element before and after |

## Why

**The owner's request.** "Redesign DD-254 Interactive so it looks and works
like SF328 Interactive." Design only: no behaviour, storage, rule or export
change. Asked four questions, the owner chose: the language column becomes a
right-panel tab; a plain card for the form header; the release is v3.0.0;
"don't add new behavior, design only".

**The form stays white in the dark theme.** SF-328 darkens its form. DD-254's
tests and Settings text have held since v2.x that the form on screen matches
what prints, so the dark theme stops at the form's edge. A comment in the
stylesheet names the one selector to change if the owner wants SF-328's
behaviour instead.

**The status tiles stay large and colour-coded.** The first v3.0.0 package
shrank them to SF-328's one-line filter chips. Owner feedback: "I did like the
status's being larger and color coded." They are v2.28.0's tiles again, built
from SF-328's card (1px line, 8px radius, its type scale) and coloured by the
tokens: Draft muted, Blocked the error red, Ready to sign the success green,
Issued the info blue, Total a filled navy tile. Cancelled takes a new token,
`--cancelled` (v2.28.0's maroon in light, a dusty rose in dark), because
cancelled work is closed and must not read as Blocked, which asks for action.

**Save Draft Workspace and Load Draft moved into More exports.** They sat in
a control strip above the form, beside the guide search. The guide search
moved to the right panel, as in SF-328, and the strip went with it; More
exports is the form bar's menu for files. The owner was not asked about this
move.

**Not taken from SF-328.** Its toasts: DD-254 reports in place and has none,
and adding them would be new behaviour. Its question cards and answer buttons:
DD-254's items keep their own controls, restyled. Its dark form: see above.
The pane headings in the right panel are visually hidden because the tabs
label the panes; they remain headings for screen readers.

**Settings shows the dashboard toolbar above it.** Settings replaces the
draft list as before; the dashboard toolbar above the list stays on screen.

## Verification

- **1721 assertions, 0 failures.** One added (the Language tab swaps the
  panes and stores nothing). Fifteen restated, each because the property it
  pinned moved from inline markup to a class or a new place, and each
  justified by the owner's request in its phase commit: section 55's dark
  colours (read from the dark tokens); six on the dashboard (card status,
  hold badge, badge row, cards outside a batch, selection-bar buttons, the
  workspace width fallback); section 68's headings, section 131's language
  rail (now a tab) and the OMB line; the settings card count and the CAV
  Apply state; the copy dialog's scrolling, template rows wrapping and a
  closed contract's red label. No behaviour assertion was removed.
- **Exports unchanged.** One fixed, fully filled record was exported by
  v2.28.0 and by this build. The official dynamic PDF, the XFA data and the
  preparer's worksheet are byte-identical. Both CO package editions, HTML and
  PDF, differ only in the release name they print ("DD254 Interactive v3.0.0
  (Tool 2.181)"); the notes report and the CO package PDFs also record the
  time they were made. The export functions' code is identical between the
  builds.
- **Computed styles.** Every element of the demo, in light and dark themes and
  in print, was compared before and after the stylesheet merge; the only
  differences were the intended token values. A dark-theme audit found no
  light ground left in the chrome.
- Script blocks 21/21 parse; both builds pass the native-browser smoke test;
  check_scripts, check_release_tools, check_documentation, check_manifest and
  verify_pdflib pass.
- Screenshots of every surface were taken in both themes before (v2.28.0) and
  after, beside SF328 Interactive.

## Limits

- The form is a facsimile of the DD Form 254 and keeps its own layout inside
  the middle column; only its frame and help text follow SF-328.
- 303 style attributes remain: display toggles that scripts and tests read,
  per-element geometry, and the exported reports, whose HTML must carry its
  own styles.
- The demo banner keeps its inline styles because the demo seed was not
  changed; one commented rule using `!important` gives it SF-328's look.
