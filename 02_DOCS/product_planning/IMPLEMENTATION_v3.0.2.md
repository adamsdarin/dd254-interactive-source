# PRD implementation update - v3.0.2

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Added | Does |
| --- | --- |
| `dashBatchTakeOut(ids,why)` | Deletes `rec.batch` on each root and strips the batch's tag from its open holds; audits `batch` per request |
| `dashBatchUnbatch(id)` | Batch header's Unbatch: confirm, take every member out, audit `batch-unbatched` |
| `dashBatchUnbatchSelected()` | Selection bar's Unbatch: roots of the ticked cards that are batched, any requestor; confirm, take out |
| `dashBatchHeldNote(n)` | The confirmation's note for a batch on hold |

Changed: the Batch dialog's "take out" calls `dashBatchTakeOut`; the batch
header and the selection bar gain **Unbatch**; `.dash-batch-cards` is a flex
column (was a 360px auto-fill grid).

Unchanged: the DD-254 form, templates, settings and every other stored field.

See [release assessment](../RELEASE_ASSESSMENT_v3.0.2.md) and
[prior implementation map](IMPLEMENTATION_v3.0.1.md).
