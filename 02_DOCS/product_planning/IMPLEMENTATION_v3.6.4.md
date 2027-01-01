# PRD implementation update - v3.6.4

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Item | Change |
| --- | --- |
| `TOOL_VERSION`, `RELEASE_VERSION`, page title | 2.200 and 3.6.4. |
| `rcv254Level()` | Reads the numbers the official form saves: 0 blank, 1 Top Secret, 2 Secret, 3 Confidential, 4 None. |
| `tplSrcLevels()` | Passes stored values through `rcv254Level()`, so templates imported earlier show levels. |
| `rcv254ExtractDatasets()` | For form data in one block: accepts a line break inside the closing tag, and a prefix declared on the enclosing element. |

No new stored settings and no new fields on a DD-254 or a template.

Tests: 1950 assertions; section 194 of `dd254_regression.js` is new (6).

Unchanged: the DD-254 form's fields, every rule, and every PDF and XFA export.

See [release assessment](../RELEASE_ASSESSMENT_v3.6.4.md) and
[prior implementation map](IMPLEMENTATION_v3.6.3.md).
