# PRD implementation update - v3.7.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Item | Change |
| --- | --- |
| `TOOL_VERSION`, `RELEASE_VERSION`, page title | 2.201 and 3.7.0. |
| `prn254Read()` and the `prn254` functions | New. Read a PDF's text with positions, rebuild its lines, and cut out Block 13. |
| `prn254Ask()` | New. The preview for a printed copy. |
| `rcv254Import()` | Tries the printed page when a PDF has no form data. |
| `rcv254Marking()` | The marking rule, moved out of `rcv254Parse()` so both readers use it. |
| `rcv254Parse()` | Carriage returns become line breaks. |

No new stored settings and no new fields on a DD-254 or a template.

Tests: 1959 assertions; section 195 of `dd254_regression.js` is new (9).

Unchanged: the DD-254 form's fields, every rule, and every PDF and XFA export.

See [release assessment](../RELEASE_ASSESSMENT_v3.7.0.md) and
[prior implementation map](IMPLEMENTATION_v3.6.4.md).
