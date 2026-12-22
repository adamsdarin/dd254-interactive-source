# PRD implementation update - v3.5.2

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Function | Change |
| --- | --- |
| `dashOverlapWhy(a,b)` | New. `'order'` for the same task order, `'prime'` when both run under the prime's DD-254 on a shared subcontract or solicitation number (N/A is not one), or `''`. |
| `dashOverlapCovers(a,b)` | Now true whenever `dashOverlapWhy` gives a reason. |
| `dashOverlapOwnOrders()` | New. The orders whose coverage is their own DD-254, read once per check. |
| `dashOverlapNums(rec,ownOrders)` | Adds `own`: the box beside Item 2, or the order's coverage. |
| `dashBatchOverlap()` | Leaves out a request whose live record is a Final. |
| `dashOverlapNote()`, `dashOverlapReason()`, `dashOverlapDialog()`, `dashBatchOverlapCheck()`, `dashBatchHtml()` | Say whether an order runs under the prime's DD-254; the request for the prime itself is kept by default. |

No new stored settings and no new fields on a DD-254.

Tests: section 186 in `dd254_regression.js`, 21 tests (16 before).

Unchanged: the DD-254 form's fields, every PDF and XFA export.

See [release assessment](../RELEASE_ASSESSMENT_v3.5.2.md) and
[prior implementation map](IMPLEMENTATION_v3.5.1.md).
