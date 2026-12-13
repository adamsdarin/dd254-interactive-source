# PRD implementation update - v3.3.1

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Function | Change |
| --- | --- |
| `ctCaptureData()` | Sets `data.safe` from the form's `sfg1b`, normalised by `ctSafeNorm` (N/A is NONE). Blank when the form has no Item 1a or Item 1b is above it (`CT_LV_RANK`). |
| `dashCtCapture(i)` | When the row has its own Item 1a (`row.level`), sets `data.level` to it and `data.safe` to the row's Item 1b, else the template's previous `data.safe`, so a variant keeps its pair. |

`ctSaveFormTemplate` is unchanged: it saves `ctCaptureData()`, which now
carries the pair. No stored field is new: `data.safe` is the field v3.3.0
reads through `ctSafeOf`.

Tests: section 184 of `dd254_regression.js` (3).

Unchanged: the DD-254 form's fields and rules, every PDF and XFA export,
every other library.

See [release assessment](../RELEASE_ASSESSMENT_v3.3.1.md) and
[prior implementation map](IMPLEMENTATION_v3.3.0.md).
