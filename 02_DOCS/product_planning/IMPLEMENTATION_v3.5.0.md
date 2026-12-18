# PRD implementation update - v3.5.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Function | Change |
| --- | --- |
| `dashOrderCoverage(prime,order)` | New. The recorded coverage of an order: `'prime'`, `'order'`, or `''` when not recorded. |
| `dashBatchOverlap(members,drafts,kids)` | New. Groups a batch's live, open requests by `ctContractKey(prime)`; flags prime-level requests and orders not set to their own DD-254; finds the prime's newest Issued prime-level DD-254 outside the batch (not a solicitation or Final). |
| `dashOverlapDialog(found)`, `dashOverlapCancel(picks)`, `dashBatchOverlapCheck(batchId,quiet)` | New. The dialog (`#dashOverlapDlg`), cancellation with `rec.cancel={reason,date,from}` and the `cancelled` and `status` audit entries, and the check run from Batch and from the header. |
| `dashBatchSelected()` | Runs the check, quietly, after a batch is made. |
| `dashBatchHtml(...,drafts)` | Header badge `.dash-ov-badge` while an overlap stands. |
| `DD254_ACTION_DATE`, `adTodayYmd()`, `dd254ActionDateFinding(spec,raw,today)` | New. One finding text for an action date before today, naming the field's date only. |
| `dashActionDateStale(rec)`, `actionDateFixButton(message)` | New. The finding from a stored record (honouring a set-aside); the "set to today" button in Checks. |
| `run()` | Raises the finding and marks the field, except on Issued, Cancelled and Skipped. |
| `dashSetStatus()`, `dashBulkIssue()`, `cardHtml()` | Read the date from the record at the status change, in bulk issue, and on the card (`.dash-date-old`). |

No new stored fields. Cancellations use the existing `cancel` record; set-asides
the existing `dismissed` map.

Tests: sections 186 (10) and 187 (9) of `dd254_regression.js`; the `CLEAN()`
fixture and the stand-alone Revision test use today's date (`TODAY_YMD`).

Unchanged: the DD-254 form's fields, every PDF and XFA export.

See [release assessment](../RELEASE_ASSESSMENT_v3.5.0.md) and
[prior implementation map](IMPLEMENTATION_v3.4.0.md).
