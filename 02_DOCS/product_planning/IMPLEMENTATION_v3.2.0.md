# PRD implementation update - v3.2.0

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Added | Does |
| --- | --- |
| Settings `issueMail` (type `mail`) | Subject and message, localStorage `dd254_mail_subject` / `dd254_mail_body`; blank = built-in |
| `mailSubjectFor` | Fills the subject's fields from the DD-254s being issued; feeds `dashIssueMailMany` |
| `newest()` in `dashRenderCards` | Groups and sorts a chain by its newest member's `createdAt` |
| `cbiA11y`, `cbiSyncDis` | Tile inputs named by `.ck`, described by `.cd`; Space/Enter sent to `tile.click()`; `.dis` tiles aria-disabled |
| `a11yClickables`, `a11ySkip` | role=button and Tab for clickable spans and badges; skip link to the visible main |
| `a11yDlgOpen`, `a11yDlgClosed`, `a11yWatch` | Dialog role and name, initial focus, Tab trap, focus return, from one MutationObserver |
| `a11yReportDoc`, `a11yReportSave` | Shared shell for the HTML report editions |
| `dashCompareHtml`, `tplBookHtml`, `coPackageHtmlSave` | HTML editions of the change report, template library and review package |

Changed: the distribution dialogs' rows use `<label for>` and named inputs;
`#workflowLeftBanner` is a `div`; `#dashView` is `role=main`; `.rpanel`
h4/h5 carry aria-level 3/4; `.cal-btn` is at least 28x24; the review
package's label cells are `<th scope="row">`.

Unchanged: the DD-254 form's fields and rules, every PDF and XFA export, and
every stored field.

See [release assessment](../RELEASE_ASSESSMENT_v3.2.0.md) and
[prior implementation map](IMPLEMENTATION_v3.1.0.md).
