# PRD implementation update - v3.4.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Function | Change |
| --- | --- |
| Type-ahead (`taOpen`, `taClose`, `taChoose`, `taOptions`, `taMatch`, `taAttach`, `taDetach`) | New. Document-level focusin, click, input and keydown listeners serve every `input[list]`, including fields drawn later. Options come from the field's `<datalist>`; matching is a case-insensitive substring of the value or its label. While the field has focus its `list` attribute is moved to `data-ta-list` so the browser's popup cannot open; it is restored on focusout. A pick sets the value and dispatches `input` and `change`. ARIA combobox / listbox with `aria-activedescendant`; the list is `#taBox`, position fixed, at most `TA_MAX` (200) rows. |
| `npEmailList` (create dialog) | Each option carries the requester's name as its `label`. |
| `buildTplSelects()` | Skips entries that are not objects and reads a CAGE through `String()`, so a numeric CAGE or a null entry no longer throws. The CSO list keeps its indices. |
| `facTplByCage()`, `applyPerfTplFromSearch()`, `applyFacTplFromSearch()` | Read CAGEs through the new `tplCageOf()`; skip non-object entries. |
| `ctEditorHtml()` | No 18f box (`#ctNo18f_i`, class `ct-no18f`) in Item 18; the template's 18f box and address get ids and are disabled while it is ticked. The four `sel()` lists get `aria-label`. |
| `ctNo18fSet(i,on)` | New. Sets `data.no18f`; when on, clears `c18['18f']` and `t18f`. |
| `ctApplyDataToWorkspace()` | When `d.no18f`, sets `checks.dist18f=false` and `texts.dist18fOther=''`. Reached by creation, `dashApplyB13`, `dashApplyTpl`, the copy rebuild and the Revision rebuild. |
| `ctApply18()` | Honours `no18f`, including a template that also ticks 18f. |
| `dashCtCapture()` | Keeps `no18f`; does not capture the form's 18f over it. |
| `ctDupContent()`, `ctSummary()`, template book, panel card | Carry and show `no18f`. |
| `TPL_IO` columns (DD-254 templates and Contract Types) | New **No 18f** column. |

New stored field: `data.no18f` (boolean) on DD-254 templates and Contract
Types; absent means off. Older builds ignore it.

Tests: section 185 of `dd254_regression.js` (12); the editor checkbox count
under "Approved template storage" counts `.ct-no18f` apart.

`demo_seed.html`: demo templates keep the full programme name of their
security manager, so `smPairsFor` pairs them.

Unchanged: the DD-254 form's fields and rules, every PDF and XFA export.

See [release assessment](../RELEASE_ASSESSMENT_v3.4.0.md) and
[prior implementation map](IMPLEMENTATION_v3.3.1.md).
