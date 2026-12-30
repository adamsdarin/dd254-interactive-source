# PRD implementation update - v3.6.1

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Item | Change |
| --- | --- |
| `TOOL_VERSION`, `RELEASE_VERSION`, page title | 2.197 and 3.6.1. |
| `run()` | 10f with Item 15 at No goes to `warns`, not `errors`. `i15req`, which shows `a15Req`, is 10e(1) only. |
| 10f box, `a10fItem14`, `a15Req`, `a2bSubSign` and their authority labels | Reworded. The 10f box states one Item 15 claim instead of two that disagreed. |
| `exportPrep254()` | Item 15 line only when Item 15 is not Yes; collateral, addendum and signature lines reworded. |
| `coPackageModel()`, `coPackageHtml()`, `coPackagePdfBytes()` | The same rules, reworded. |
| `TPL_DEFAULTS['10f']` | Addendum and signature sentences reworded. |
| 10f box note, worksheet `SAP ADDENDUM:` line, package addendum line | Whether the addendum must be classified is shown as a conflict between DoDM 5205.07 10.1.c and DoDI 5205.11 5.5.b. |
| `manual_source/build.py` | A section number is not linked when it is part of a longer paragraph number (5.5 in DoDI 5205.11 5.5.b). The manual's other links are unchanged. |
| `make_rule_catalog.py` | `BASELINE_AUTHORITIES` holds edition and source; `BASELINE_CHECKED` holds the date. |

No new stored settings and no new fields on a DD-254.

Tests: section 191 of `dd254_regression.js` (7); one older test updated.

Unchanged: the DD-254 form's fields and the exported DD Form 254.

See [release assessment](../RELEASE_ASSESSMENT_v3.6.1.md) and
[prior implementation map](IMPLEMENTATION_v3.6.0.md).
