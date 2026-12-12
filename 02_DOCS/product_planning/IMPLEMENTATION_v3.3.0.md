# PRD implementation update - v3.3.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

## Data

No new store. A DD-254 template (`TPL_CT`) and a Contract Type (`TPL_B13`)
already carried `level` (Item 1a) on the row and in `data.level`. They now
also carry `safe` (Item 1b: `''`, `NONE`, `C`, `S`, `TS`) in both places.
`NA` and `N/A` are normalised to `NONE`. A DD-254 record gains `ctTypeVar`,
the variant key of the Contract Type it was built from; records without it
behave as before.

## Functions

| Function | Role |
| --- | --- |
| `ctLvNorm`, `ctSafeNorm`, `ctSafeOf`, `ctVarOf` | Read a template's pair; Item 1b above Item 1a is cleared |
| `ctVarKey(t)` | `''` for a plain template, `C/*` for a level with any Item 1b, `S/S` for a pair |
| `ctVarText`, `ctVarTag`, `ctVarWantText`, `ctSafeLabel` | Words for the pair, always beside the colour |
| `ctFamKey(t, kind)` | The family a variant belongs to: contract and order for a template, name for a Contract Type |
| `ctVarPick(list, a, b)` | Exact pair, then level with any Item 1b, then a single same-level template when Item 1b is blank, then the plain template; `how` says which |
| `ctSafeChoices`, `ctSafeOpts`, `ctVarPaint`, `ctSafeSet` | The Item 1b list on a row and its colour |
| `ctVarDialog`, `ctVarMake(i, pair)` | Make variant: refuses a pair the family has, copies with a new id, sets the pair, logs `template-variant-made` |
| `ctSafeForForm` | The form's Item 1b for `ctMatchesForm` / `ctCandidates` |
| `dashTplVarSay`, `dashTplVarNote` | Messages: plain template used, variants exist, picked template is for another pair |

## Changed

| Function | Change |
| --- | --- |
| `tplChainKey` | Appends the variant key; the plain key is unchanged |
| `ctDuplicatePairs` | Keys on contract, order and variant |
| `dashIntakeMatch(prime, order, lv, sf)` | Partitions by kind and variant, reduces each chain, then picks with `ctVarPick` |
| `dashTplModel`, `dashTplChooser` | Variant tags and colour classes; a manual pick follows Items 1a / 1b to its family sibling |
| `dashPartyPrompt` | Items 1a and 1b (`np_1a`, `np_1b`) when creating a stage; returned as `fcl1a`, `sfg1b` |
| `dashNewDraft` | Writes Items 1a and 1b before the template is applied; records `ctTypeVar` |
| `ctApplyDataToWorkspace` | Fills Items 1a and 1b only if empty, never Item 1b above Item 1a |
| `ctTypeByLabel(label, vk)` | Uses the recorded variant, else the form's pair, else the plain Contract Type |
| `ctLevelSet` | Clamps Item 1b and repaints |
| `dashCopyPrompt`, `dashSecurityManager`, `dashApplyB13`, `dashDuplicate`, `dashOpen` | Pass or record the pair |
| `TPL_IO` (`ctC`) | Columns Item 1a Level and Item 1b Level; merge key is the name plus the variant |
| `tplPackPlan` | Name key includes the variant |

## Styles

`--lv-c`, `--lv-s`, `--lv-ts` and their `-bg` tints, light and dark;
`.lv-row-C/S/TS` (tint and a 5 px bar), `.lv-tag-*`, `.tplpick-tag-lv*`.

Tests: section 183 of `dd254_regression.js` (17).

Unchanged: the DD-254 form's fields and rules, every PDF and XFA export, every
other library.

See [release assessment](../RELEASE_ASSESSMENT_v3.3.0.md) and
[prior implementation map](IMPLEMENTATION_v3.2.3.md).
