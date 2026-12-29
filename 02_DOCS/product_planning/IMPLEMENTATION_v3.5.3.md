# PRD implementation update - v3.5.3

The browser-only constraint is unchanged: one downloadable HTML file, the
existing browser database, user-managed backups. No server, no network, no
accounts.

| Item | Change |
| --- | --- |
| `TOOL_VERSION`, `RELEASE_VERSION`, page title | 2.195 and 3.5.3. Nothing else in the build changed. |
| Manual 2.6, 2.7, 2.8 | New. The repositories and what they feed, the set-up order, the process start to finish. |
| Manual 3.19 | New. Working with batches, and the batch check. |
| Manual chapter 5, 5.7, 8.2 | Ten libraries, with Requesters; what spreadsheet export and template sharing leave out. |
| Manual chapter 1, 4.11, 5.3 | Four section references corrected; a pointer to 2.6 to 2.8. |
| Manual 2.5 | All 19 settings, by the tool's names. |
| Manual 3.3, 3.7, 3.13, 3.18, 3.19, 4.4 to 4.13, 5.1 to 5.9, 6.2, 8.2, 9, 10 | Corrected after a review against the build and the form instructions. |
| `manual_source/build.py` | New layout: linked contents and index, repository map, process path, release notes at the back. Lists restart in each section. |

No new stored settings and no new fields on a DD-254.

Tests: unchanged, 1896 assertions.

Unchanged: the DD-254 form's fields, every PDF and XFA export.

See [release assessment](../RELEASE_ASSESSMENT_v3.5.3.md) and
[prior implementation map](IMPLEMENTATION_v3.5.2.md).
