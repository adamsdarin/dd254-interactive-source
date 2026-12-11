# PRD implementation update - v3.2.2

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Added | Does |
| --- | --- |
| `mailContractOrderOf(r)` | Item 2a (else 2b, then 2c) and the task order, joined " - "; the contract alone when there is no order |
| `{contract-order}` in `MAIL_FIELDS` and `mailFieldValues` | One pair per DD-254, joined by the `mailJoin` setting |
| `MAIL_JOIN_KEY`, `mailJoinGet/Set/Sep`, `SETTINGS_DEFS` `mailJoin` | AND (default) or commas for `{contract}` and `{contract-order}`; audited; in the settings export |
| `I13_RULE_FCL`, `i13RuleFclName` | The Item 1a levels a rule can be limited to |
| `i13RuleHas(body,r)` | Phrase search, or whole-word search when the rule says so |
| `I13_RULE_LEVEL_SET`, `i13RuleAddLevelSet()` | The four ready-made classification-level warnings, added once |

Changed: `scanItem13`'s `ID` and `ONE` patterns accept the item letter in
parentheses ("11(m)", "10(e)(1)"); `dashItem13Parts` accepts "Item" after
"Reference" and folds the id; `i13RuleClean` keeps `fcl` and `whole`;
`i13RuleFindings(text,stage,fcl)` skips a rule whose level is not the form's
Item 1a; the rule message, status line and editor show the level and the
whole-word choice; `mailFill` accepts hyphenated field names;
`dashDuplicate` no longer clears 18f after the template rebuild (it still
clears the original's before it).

Unchanged: the DD-254 form's fields and rules, every PDF and XFA export,
every stored field, and the built-in issuance e-mail wording.

See [release assessment](../RELEASE_ASSESSMENT_v3.2.2.md) and
[prior implementation map](IMPLEMENTATION_v3.2.1.md).
