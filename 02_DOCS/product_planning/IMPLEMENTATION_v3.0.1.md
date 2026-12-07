# PRD implementation update - v3.0.1

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts. This release changes the design only; no stored field, rule or
export was added, removed or changed.

| Added | Does |
| --- | --- |
| `.dashbar .dash-new` | 15px semibold, 10px by 16px padding, for the dashboard toolbar's New Solicitation and Original (no solicitation) buttons |

Changed: `.dash-grid` is a single flex column (12px gap) instead of a grid of
360-pixel columns; `.dashbar input[type=search]` starts at 200px instead of
220px; the two new-draft buttons carry the `dash-new` class.

Removed: `.dash-grid>.dash-daygroup,.dash-grid>.dash-batch,.dash-grid>.dash-empty{grid-column:1/-1}`,
which only mattered while the list had more than one column.

Unchanged: every id, handler and string the suite, the smoke test or the
application reads; `dashRenderCards` and `dashNewDraft`; storage keys and
record shapes; validation rules and their text; every export.

See [release assessment](../RELEASE_ASSESSMENT_v3.0.1.md) and
[prior implementation map](IMPLEMENTATION_v3.0.0.md).
