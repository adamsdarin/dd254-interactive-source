# PRD implementation update - v2.26.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Added | Does |
| --- | --- |
| `dashTplModel(prime, order)` | The list as rows (`section`, `head`, `sub`, `opt`): one group per prime contract, typed contract first; current revisions only; followers nested under the prime's resolved template; own-coverage orders under a sub-heading; closed contracts, then templates with no contract |
| `dashTplVer(t, n)` | The version tag ("v2 Gov Rev 1") and its spoken form |
| `dashTplFollowNote(v)` | "Task Order N follows prime contract P." for a chosen follower line |
| `.tplpick*` styles | The button, filter box, listbox, headings, indents and tags |

Changed: `dashTplChooserHtml` emits a button (`<p>_tplbtn`), a popup
(`<p>_tplpop`) with a filter input (`<p>_tplq`) and a `role="listbox"`
(`<p>_tpllist`) in place of the select; `<p>_tpl` is now their wrapper.
`dashTplChooser` draws the rows, handles the keyboard (arrows, Enter, Esc, Tab;
Enter and Esc are stopped so the dialog neither submits nor closes), and its
`match(m, prime, order)` takes what is typed so the matching contract leads and
a typed follower order lands on its own line. `value()` also returns `order`.
The create and copy dialogs pass the typed contract and order and word the
status line for a follower. `dashCopyPrompt` starts the order box empty.
`dashDuplicate` clears `checks.dist18f` / `texts.dist18fOther` before any
template is applied, writes `texts.iEffort` from the dialog even when empty,
sets `checks.iStandalone` from `dd254OrderStandalone`, and reconciles the
supported-effort line with `supText`.

Unchanged: `dashIntakeMatch`, `ctPickerEntries` / `ctPickerOptions` /
`ctPickerTypeahead` (the picker above Item 13 and the card type-ahead), the
Contract Type list's order, `dashPartyApply`, `dashSpawn`, and the stored shape
of templates, orders and records.

See [release assessment](../RELEASE_ASSESSMENT_v2.26.0.md) and
[prior implementation map](IMPLEMENTATION_v2.25.1.md).
