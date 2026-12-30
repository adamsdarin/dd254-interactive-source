# PRD implementation update - v3.6.2

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Item | Change |
| --- | --- |
| `TOOL_VERSION`, `RELEASE_VERSION`, page title | 2.198 and 3.6.2. |
| `.cls-banner` | Its background is the fixed dark green that `updateBanner()` uses for UNCLASSIFIED, not `--mark-u`, which the dark theme lightens. |

v3.6.1 was not published on its own. Its changes, in the map linked below, are
part of this release.

No new stored settings and no new fields on a DD-254.

Tests: 1936 assertions; section 192 of `dd254_regression.js` is new (2).

Unchanged since v3.6.1: the DD-254 form's fields, every rule, and every PDF and
XFA export.

See [release assessment](../RELEASE_ASSESSMENT_v3.6.2.md) and
[prior implementation map](IMPLEMENTATION_v3.6.1.md).
