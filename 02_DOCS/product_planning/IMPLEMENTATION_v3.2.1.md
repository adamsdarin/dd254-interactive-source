# PRD implementation update - v3.2.1

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Added | Does |
| --- | --- |
| `mailContractOf`, `mailOrderOf` | Item 2a then 2b (2c when 2b is blank) joined " - "; the task order on its own |
| `{order}` in `MAIL_FIELDS`; `each(fn,sep)` in `mailFieldValues` | `{contract}` joins several DD-254s with " AND "; other fields keep their separator |
| `uiAlert(msg)` | `uiModal('alert',msg)`: the OK-only themed dialog, returns a promise |
| `uiNotice(message)`, `#uiNotice` | Non-blocking status notice for four success messages; × or Escape dismisses and returns the focus |
| `#stepAnnounce` | Polite status line written by `showStep` on a real step change |
| `#checkAnnounce` | Polite status line; `rpCountsSync` writes the counts 900 ms after they last changed |
| `dashReturnTo(id)` | After `showDashView`, scrolls the card just left to the centre and focuses its Open button |
| `.tpl-lbl`, `.tpl-fac-row` | Shared label width for the Facility, Performance, CSO and Certifier libraries; the Facility row wraps below 1000px |

Changed: `ctRepoRender` heads a prime group with the contract number alone
and CSS draws a rule between groups; `ctOrderSeedFromPrime` names a new
order template from the order type, order number and prime number;
`dashDuplicate` clears `dist18f` and `dist18fOther` after a template rebuild;
`.dlg-ov>.dlg-box` is capped at the window height and scrolls; `.topbar .sub`
shrinks with an ellipsis and is dropped below 640px; `#errorsPanel` and
`#warnsPanel` are no longer live regions; template text areas are at least
three lines tall.

Unchanged: the DD-254 form's fields and rules, every PDF and XFA export,
every stored field, and the built-in issuance e-mail wording.

See [release assessment](../RELEASE_ASSESSMENT_v3.2.1.md) and
[prior implementation map](IMPLEMENTATION_v3.2.0.md).
