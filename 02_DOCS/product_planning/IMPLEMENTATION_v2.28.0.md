# PRD implementation update - v2.28.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Added | Does |
| --- | --- |
| `rec.batch` | `{id,n,name,at}` on a root record; absent when not batched |
| `dashBatchId`, `dashBatchReqKey`, `dashBatchWho`, `dashBatchDate`, `dashBatchLabel` | Sanitized id, requestor key, display name and date; custom name or "Who · Batch n · received date" |
| `dashBatchRootOf`, `dashBatchIndex`, `dashBatchLive`, `dashBatchCounts`, `dashBatchHasHold`, `dashBatchAll` | Index of batches from the drafts; follow-ons ride with their root |
| `dashBatchDialog`, `dashBatchSelected` | New batch (with date), move into another of that person's batches, or take out |
| `dashBatchRename`, `dashBatchHold`, `dashBatchRelease` | Header actions; holds are tagged `batch:<id>` and released only by that tag |
| `dashBatchToggle`, `dashBatchSelect`, `dashBatchHtml` | Header: collapse, select all members, counts, hold badge |

Changed: `dashRenderCards` emits each batch block once, where its first member
falls in the current sort, and in "edited" order groups a batch by its received
date; the selection bar gains **Batch…**; `dashSearchText` includes the batch
label; `dashDuplicate` and `dashSpawn` drop `batch` from the copy. The base `.dash-btn` rule gains a dark
slate background (inline colours still win) and `.dash-sel-bar .dash-btn` is
pinned to it, so selection-bar buttons are no longer white on the browser's grey.

Unchanged: the DD-254 form, templates, settings and every other stored field.

See [release assessment](../RELEASE_ASSESSMENT_v2.28.0.md) and
[prior implementation map](IMPLEMENTATION_v2.27.0.md).
