# PRD implementation update - v3.5.1

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Function | Change |
| --- | --- |
| `REQ_CONTACTS`, `reqContactsGet()`, `reqContactsSet(v)`, `reqContactOn(k)`, `reqContactToggle(k)` | New. The contacts a DD-254 cannot be issued without, over one key (`dd254_req_contacts`; `none` is an empty list). Default: every contact but `fsoPerf`. |
| `SETTINGS_DEFS`, `settingsRender()` | New `reqContacts` setting and `contacts` control type. |
| `dashDistRequired(rec)` | Each row names its `contact`. `missing` is the gaps that stop an issue; `noted`, new, is the gaps that do not. `addrs` is unchanged. |
| `dashContactNote(rec)`, `dashContactLabels(rows)` | New. The "No address recorded" line (`.dist-noted`) in both issuance windows. |
| `dashSetStatus()`, `dashBulkIssue()` | Stop messages name the setting; `issued-without-contact` audit entry. |
| `run()` | A missing Item 7 FSO e-mail is a recommendation when that contact is not required. |
| Full Backup restore | The prompt about settings also names the required contacts. |
| `dashOverlapNums(rec)`, `dashOverlapSameRef(a,b)`, `dashOverlapCovers(a,b)` | New. Two requests match on prime contract, task order, and subcontract or solicitation number. |
| `dashBatchOverlap()`, `dashOverlapDialog()`, `dashOverlapReason()`, `dashBatchHtml()` | Use the three-way match; keep choices, ticks, reason and badge text follow it. |
| `dashOrderCoverage()` | Removed. |

One new stored setting. No new fields on a DD-254.

Tests: section 188 (12) is new and section 186 (16) rewritten in
`dd254_regression.js`.

Unchanged: the DD-254 form's fields, every PDF and XFA export.

See [release assessment](../RELEASE_ASSESSMENT_v3.5.1.md) and
[prior implementation map](IMPLEMENTATION_v3.5.0.md).
