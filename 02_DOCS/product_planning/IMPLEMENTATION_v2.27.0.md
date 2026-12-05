# PRD implementation update - v2.27.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Added | Does |
| --- | --- |
| `i13RulesGet`, `i13RulesSet`, `i13RuleClean` | localStorage `dd254_i13_rules`; every read and write cleaned to `{id,label,kind,text,stages,severity}` |
| `i13RuleNorm`, `i13RuleActive` | Case, whitespace, curly quotes and dashes folded; a rule needs wording and a stage |
| `i13RuleStageForForm` | `DD254_STAGE` from the record, else solicitation marking, else Item 3 |
| `i13RuleMessage`, `i13RuleFindings` | Stable finding text; `{block,warn}` for the validation pass and the prep worksheet |
| `i13RulesHtml`, `i13RuleEdit`, `i13RuleAdd`, `i13RuleDrop`, `i13RuleStatusHtml` | The Settings editor; every change audited |

Changed: `resetFormFields`, `dashOpen` and the post-upgrade recount set
`window.DD254_STAGE`; the validation pass adds blocking rules to the errors
before the dismissal filter and warning rules to the recommendations; the prep
worksheet does the same; `SETTINGS_DEFS` gains `i13Rules`, so the rules ride in
`settingsExport`/`settingsImport`.

Unchanged: records, templates and the stored shape of every DD-254.

See [release assessment](../RELEASE_ASSESSMENT_v2.27.0.md) and
[prior implementation map](IMPLEMENTATION_v2.26.0.md).
