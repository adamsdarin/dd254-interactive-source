# PRD implementation update - v3.6.3

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Item | Change |
| --- | --- |
| `TOOL_VERSION`, `RELEASE_VERSION`, page title | 2.199 and 3.6.3. |
| `dashWasSent()`, `dashRevHolders()` | New. A cancelled Revision holds its number if it was issued or has a distribution recorded; `dashSpawn()` numbers from these. |
| `dashRevNumberTaken()` | New. `dashSetStatus()` asks it when a cancelled Revision is brought back. |
| `reqRecordCompletion()` | Called from `dashSetStatus()` as well as `dashBulkIssue()`, after the save, and only the first time a DD-254 is issued. |
| To and CC wording | The form's two headings and empty lists, both issuance windows, and the Settings card. |

No new stored settings and no new fields on a DD-254.

Tests: 1,944 assertions; section 193 of `dd254_regression.js` is new (8).

Unchanged: the DD-254 form's fields, every rule, who receives the issuance
e-mail, and every PDF and XFA export.

See [release assessment](../RELEASE_ASSESSMENT_v3.6.3.md) and
[prior implementation map](IMPLEMENTATION_v3.6.2.md).
