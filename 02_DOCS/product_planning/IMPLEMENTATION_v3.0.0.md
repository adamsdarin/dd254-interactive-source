# PRD implementation update - v3.0.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts. This release changes the design only; no stored field, rule or
export was added, removed or changed.

| Added | Does |
| --- | --- |
| `<style id="sf328Design">` | The one stylesheet: SF-328's tokens on `:root,.fw`, its shell, form layout and components, and DD-254's remaining rules on those tokens |
| `<style id="themeSheet">` | Now only the dark token values (inside `@media screen`) and the three view grounds |
| `header.topbar`, `#topRelease`, `#navDash`, `#navSettings`, `topNavDash()`, `topNavSettings()` | Top bar; the buttons call the views' existing open and close functions |
| `.dashbar`, `.dash-filters`, `.dash-foot` | Dashboard toolbar, the status row (`#dashStatusCounts`), storage footer |
| `.dash-tile` (`t-draft`, `t-blocked`, `t-ready`, `t-issued`, `t-cancelled`, `t-total`, `t-avg`), `--cancelled` | The large status tiles: each status tile is the `dashSetStatusFilter` button with `aria-pressed`; Total and the average are not buttons. `--cancelled` is the Cancelled tone in light and dark |
| `#draftBar.formbar` | Draft title, Rename, Previous / Next (`#wizardNav`), Export Official DD-254, More exports (now holding Save Draft Workspace and Load Draft) |
| `section.card.dd-card` | "This DD-254" card at the head of step 1, holding `#toolVer`, `#releaseVer`, `#sapFlag`, `#clsSel` |
| `.rp-tabs`, `rpTab()`, `rpTabKey()` | Right-panel tabs over `#rpanelValidation`, `#workflowLeftBanner` (moved in) and `#rpanelChecklist`; the choice is not stored |
| `u-*` utility classes, `uTone(el,t)`, `u-sel`, `u-dup` | What scripts wrote as inline styles; each selector repeats its class so it outranks element rules as the inline style did |
| `.dlg-ov`, `.dlg-box`, `.modal` | Dialog backdrop and box, dark in the dark theme |

Changed: `renderWpDots` emits named section buttons (same `showStep`
handler, error counts and ticks); findings and alerts use SF-328's `.find`
note; Item 3's state, the counts and the advisory chips use its `.chip`;
`settingsRender` emits one card per setting plus "About this build" (release
from `releaseLabel()`); `uiModal`, `uiChoice` and the batch and terms dialogs
use `.modal`. The "Copy Attachments" button's malformed style attribute
became `class="btn small"`. Unused rules were removed.

Retired: the dark DoD form header, the left language column as a column (its
content is the Language tab), the control strip above the form (the guide
search is in the panel, Save and Load are in More exports), the per-component
dark overrides, and the `--sh-*` colour aliases.

Unchanged: every id, class, handler and string the suite, the smoke test or
the application reads; storage keys and record shapes; validation rules and
their text; every export; the printed form, apart from the chip and row tints,
which now come from the tokens.

See [release assessment](../RELEASE_ASSESSMENT_v3.0.0.md) and
[prior implementation map](IMPLEMENTATION_v2.28.0.md).
