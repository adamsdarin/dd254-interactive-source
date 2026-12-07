# PRD implementation update - v3.1.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Added | Does |
| --- | --- |
| `#icoSprite`, `ic(name)` | Inline SVG symbols and the one function that writes a `<use>` for them; `aria-hidden`, not focusable |
| `--paper*`, `--c-*`, `--sh-*` tokens | The form sheet's own light tokens (`:root,.fw`), chrome aliases, and three shadow levels; dark values inside `#themeSheet` |
| `dashChromeSync()` | Sets `#dashWrap[data-sub]` and `aria-current` on the top bar from which view is showing; driven by a MutationObserver |
| `shellMeasure()` | Publishes the top bar and form bar heights as `--topbar-h` / `--formbar-h` for what sticks beneath them |
| `rpCountsSync()` | Outstanding or recommendation count on `#rpTabChecks` and `#rpDrawerBtn`, and in words in `#rpCountDesc` |
| `rpDrawer(open)` | Below 1180 px, opens and closes the right panel as a drawer; Escape and the scrim close it |
| `instToggleAll()` | Opens or closes every instruction panel from `#instAllBtn` |
| `#stepBar` | Previous / Next under the form, kept in step by `showStep` |
| `tplIoMenuToggle()`, `tplColsSync()` | The template library's Import / Export menu, and column names measured from the first one-line row |
| `I3_OPEN` | The preparer's own open or closed choice for Item 3's rules, reset on changing section |

Changed: `#wizardProgress` sits in the section list and `#wizViewBtn` is a
two-button group marked with `aria-pressed`; `showStep` no longer opens
instruction panels on a first visit and `dd254_seen_steps` is no longer
written; the dashboard's status counts are `.dash-tiles` (buttons) and
`.dash-kpis` (figures); a card's status is `select.dash-status` and Delete is
`.dash-menu-danger` inside `#cardMenu_<id>`; the template editor opens with
`.tpl-head` (breadcrumb, `#tplKindSel`, toolbar).

Kept because tests or code read them: every id and inline handler,
`toggleRpanel`, `.rpanel-toggle`, `.panel-col.collapsed`, and the four
character marks named in the release assessment.

Unchanged: the DD-254 form's fields, validation, templates, settings, storage
schema, backups and every export.

See [release assessment](../RELEASE_ASSESSMENT_v3.1.0.md) and
[prior implementation map](IMPLEMENTATION_v3.0.2.md).
