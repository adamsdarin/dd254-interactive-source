# PRD implementation update - v3.2.3

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

One function added, `tplEditDropStale(key, arr)`, called at the top of
`tplSave` after the read-only check. It sets `window.TPL_EDIT` to null and
`window.TPL_EDIT_KIND` to '' when all of these hold:

| Condition | Why |
| --- | --- |
| `arr` is not `window.TPL_EDIT` | the write is not the editor saving its own copy |
| `key` is `tplKeyOf(window.TPL_EDIT_KIND)` | it is the library the copy belongs to |
| neither `TPL_DIRTY` nor `TPL_TOUCH_T` | the copy holds nothing unsaved |
| `#tplView` is hidden | the editor is closed, so no handler still reads the copy |

`dashTplEdit`, `tplBookItems`, `tplIoExport` and `tplExport` are unchanged:
they still save the copy unconditionally, which is what carries button
changes that never call `dashTplTouch`. With the copy gone there is nothing
stale for them to save.

Tests: section 182 of `dd254_regression.js` (6).

Unchanged: the DD-254 form's fields and rules, every PDF and XFA export,
every stored field, the library editors' screens.

See [release assessment](../RELEASE_ASSESSMENT_v3.2.3.md) and
[prior implementation map](IMPLEMENTATION_v3.2.2.md).
