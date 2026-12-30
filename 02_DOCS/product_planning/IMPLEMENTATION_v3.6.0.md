# PRD implementation update - v3.6.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Item | Change |
| --- | --- |
| `iEffortMore` | New stored text on a DD-254: the orders after the first, one to a line as "Task Order 0008". The first stays in `iEffort` and `iOrderType`, so older drafts mean what they meant. |
| `ordList`, `ordOf`, `ordLive` | The one answer to which orders a DD-254 is for: from stored fields, from a record, from the open form. Each number once. |
| `ordRowEl`, `ordPaint`, `ordChanged` | The rows on the form and in the create and pencil dialogs; the form stores them and updates Item 13. |
| `supLineForList`, `supReplace`, `SUP_HEAD` | The Item 13 line for several orders, and one routine that rewrites it for the form and for a stored record. |
| `dashOrdersAdd` | Adds orders to an existing DD-254 and its Item 13, with an audit entry, `task-orders-added`. |
| `dashPartyPrompt` | The offer to add to a DD-254 already there, using `dashOverlapCovers`. |
| `dashOverlapWhy`, `dashOverlapMissing`, `dashOverlapDialog` | Coverage compares lists of orders; the dialog adds the cancelled ones to the DD-254 kept. |
| `dashNameCompose`, `mailFieldValues`, `rsumText`, `ctClosedForAny`, file name | Use every order. |
| `dashBatchHeldIn`, `dashBatchHold`, `dashBatchRelease`, `dashBatchTakeOut` | A batch hold covers every open DD-254 in each request's chain, and only the batch's own mark counts as its hold. |
| `dashBatchSelect` | Clears the selection first. |
| `dashDistBlank`, `dashDistBlankWatch` | The check both issuance windows make before recording: no ticked row without a name or address. |

One new stored field on a DD-254. No new stored settings.

Tests: 1927 assertions; sections 189 and 190 are new.

Unchanged: the DD-254 form's fields, every PDF and XFA export.

See [release assessment](../RELEASE_ASSESSMENT_v3.6.0.md) and
[prior implementation map](IMPLEMENTATION_v3.5.3.md).
