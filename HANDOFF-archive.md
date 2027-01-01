# HANDOFF archive — dd254-interactive-source

Moved verbatim from HANDOFF.md on 2026-09-19 (size cap). Newest first.

# Moved 2027-01-01 (size cap, third)

Moved word for word from HANDOFF.md when v3.7.0 was published.

**Latest published release: v3.6.4 (Tool 2.200): importing a DD-254 filled in on
the official form**, build d078da4f (demo 41745d8a), published 2027-01-01. Release
commit 1a07fa6 (branch `fix/import-levels-one-block`, `verify` run 53200163441
passed); main fast-forwarded; SSH-signed tag v3.6.4 (GitHub: verified); `verify` on
main 53201894984 and on the tag 53201901942 passed; release workflow run
53201901926 passed. From a fresh download: 12/12 checksums; both HTML files and the
manual byte-identical; attestation (refs/tags/v3.6.4) verifies for both; no
`__pycache__` in the kit. Live demo dd254-interactive 5422f82, served by Pages (sha256
41745d8a...). Owner, 1 January 2027: "Go ahead" to merging, publishing and updating
the demo. The official form saves Items 1a and 1b as list numbers. Full suite
**1950/0**; section 194 is new. `browser_smoke.js` has no overall time limit: run
it with nothing heavy beside it.

# Moved 2027-01-01 (size cap, second)

Moved word for word from HANDOFF.md when v3.6.4 was published.

**Latest published release: v3.6.3 (Tool 2.199): revision numbers, the requester
count, and To and CC wording**, build 364b036e (demo 303884ca), published
2027-01-01. Release commit d09ebe5 (branch `fix/counts-revisions-labels`,
`verify` run 53170507713 passed); main fast-forwarded; SSH-signed tag v3.6.3
(GitHub: verified); `verify` on main 53172575141 and on the tag 53172590853
passed; release workflow run 53172590826 passed. From a fresh download: 12/12
checksums; both HTML files and the manual byte-identical; attestation
(refs/tags/v3.6.3) verifies for both; no `__pycache__` in the kit. Live demo
dd254-interactive 964ee35, served by Pages (sha256 303884ca...). Owner, 1 January
2027: "fix them", then "Yes" to merging, publishing and updating the demo. A
cancelled Revision holds its number only if it was sent (`dashWasSent`). Full
suite **1944/0**; section 193 is new. `browser_smoke.js` has no overall time
limit: run it with nothing heavy beside it.

# Moved 2027-01-01 (size cap)

Moved word for word from HANDOFF.md when v3.6.3 was published.

**Latest published release: v3.6.2 (Tool 2.198): a readable dark-theme banner,
and four SAP rules corrected**, build 845f4d95 (demo 4cfe634e), published
2026-12-30. Release commit d82ea66 (branch `fix/banner-dark-theme`, `verify` run
52781113092 passed); main fast-forwarded; SSH-signed tag v3.6.2 (GitHub:
verified); `verify` on main 52786513193 and on the tag 52786597247 passed;
release workflow run 52786597428 passed. From a fresh download: 12/12 checksums;
both HTML files and the manual byte-identical; attestation (refs/tags/v3.6.2)
verifies for both; no `__pycache__` in the kit. Live demo dd254-interactive
db01cbd, served by Pages (sha256 4cfe634e...). Owner, 30 December 2026: "put it
on v3.6.1 and release". v3.6.1 (02e938d, the SAP rules) and v3.5.4 (the same
rules on v3.5.3, local branch `fix/sap-rule-citations`) were never published on
their own. `.cls-banner` has a fixed color, because a new DD-254 shows it before
`updateBanner` runs. 10f with Item 15 at No is now a warning, not an error. Full
suite **1936/0**; section 191 is the SAP rules, 192 the banner.
`browser_smoke.js` has no overall time limit: run it with nothing heavy beside it.

# Moved 2026-12-30 (size cap)

Moved word for word from HANDOFF.md when v3.6.2 was published.

**Latest published release: v3.6.0 (Tool 2.196): several task orders on one
DD-254, and three fixes**, build fdcc313d (demo 889440f3), published
2026-12-30. Release commit 0c29b28 (branch `feature/several-task-orders`,
`verify` run 52758487104 passed); main fast-forwarded; SSH-signed tag v3.6.0
(GitHub: verified); `verify` on main 52760600979 and on the tag 52760690763
passed; release workflow run 52760690620 passed. From a fresh download: 12/12
checksums; both HTML files and the manual byte-identical; attestation
(refs/tags/v3.6.0) verifies for both; no `__pycache__` in the kit. Live demo
dd254-interactive 6d362ba, served by Pages (sha256 889440f3...). Owner, 29
December 2026: "I don't want the copy to spawn, I want the text up here in Block
13", so an Issued DD-254 is added to in place, never revised for this. Further
orders are in the new field `iEffortMore`; everything reads them through
`ordList`. The batch check is the second check. Owner, 30 December 2026: "make
the three fixes, then merge and cut the release": a batch hold reaches open
Revisions and Finals (`dashBatchHeldIn`), Select clears earlier ticks, and a
ticked distribution row must say who (`dashDistBlank`). Full suite **1927/0**,
sections 189 and 190 new. Tests must wait for a dialog, not for a fixed time.
`browser_smoke.js` has no overall time limit: beside other heavy jobs it once
hung; run it alone and it takes 9 seconds.

# Moved 2026-12-30 (size cap, v3.6.0)

Moved word for word from HANDOFF.md when v3.6.0 was published.

**Latest published release: v3.5.3 (Tool 2.195): the manual explains the
process and the repositories**, build 3693631e (demo 81c96c9f), published
2026-12-29. Release commit 9c71091 (branch `release/v3.5.3`, `verify` run
52596420592 passed); main fast-forwarded; SSH-signed tag v3.5.3 (GitHub:
verified); `verify` on main 52598247550 and on the tag 52598262023 passed;
release workflow run 52598262042 passed. From a fresh download: 12/12
checksums; both HTML files and the manual byte-identical; attestation
(refs/tags/v3.5.3) verifies for both; no `__pycache__` in the kit. Live demo
dd254-interactive 9456a0d, served by Pages (sha256 81c96c9f...). Owner, 29
December 2026: the manual must walk through the process and say what each
repository is for and feeds; then a critical review and a design to match their
DD-254 presentation. The tool changed only in its version number (3 bytes per
build). Full suite **1896/0**. The manual now builds on Windows, for its font;
see `02_DOCS/manual_source/README.md`. Its wording on what binds contractors
(3.14) is pinned by a test: change both or neither.

# Moved 2026-12-29 (size cap)

Moved word for word from HANDOFF.md when v3.5.3 was published.

**Latest published release: v3.5.2 (Tool 2.194): the batch check finds
task orders under the same prime's DD-254**, build 205f0d90 (demo bdcfcc5b),
published 2026-12-22 by Claude. Release commit 5add860 (branch
`release/v3.5.2`, `verify` run 51067566762 passed); main fast-forwarded;
SSH-signed tag v3.5.2 (GitHub: verified); `verify` on main 51071289750 and
on the tag 51071300656 passed; release workflow run 51071300643 passed. From a
fresh download: 12/12 checksums; both HTML files and the manual
byte-identical; attestation (refs/tags/v3.5.2) verifies for both; no
`__pycache__` in the kit. Live demo dd254-interactive 6b644e5, served by
Pages (sha256 bdcfcc5b...). Owner, 21 December 2026, after v3.5.1: four
solicitations, two of them task orders under one prime's DD-254, drew no
warning ("Did the batching logic regarding cross-checking only get applied to
one type of 254?"). It was not the type: v3.5.1 required the same task order
number. Chosen: the subcontract or solicitation number must still match; the
task orders may differ when both run under the prime's DD-254. An order with
its own DD-254 (coverage on the template screen, or `iStandalone` on the
record) matches only the same order; N/A in 2b still needs the same order; a
request for the prime itself counts as the prime's DD-254 and is kept by
default; a Final is left out. `dashOverlapWhy`, `dashOverlapOwnOrders`, `own`
in `dashOverlapNums`. Section 186 now 21 tests (7 fail on v3.5.1), including
four Solicitations and four Originals made through the create window. Full
suite **1896/0** on the stamped build. axe-core 4.10.3: 0 WCAG violations in
64 states. Generate the SBOM after the rebuild kit manifest: it reads its
hashes from there.

# Moved 2026-12-24 (size cap)

Moved word for word from HANDOFF.md to keep it under 100 lines (HANDOFF-PROTOCOL.md). Nothing was reworded or re-checked.

## Release notes, v3.5.1 and earlier

**Previous release: v3.5.1 (Tool 2.193): contacts required before
issuing are a setting, and the batch check matches all three numbers**, build
52c0389f (demo 1d93e8d2), published 2026-12-21 by Claude. Release commit
d167c0f (branch `release/v3.5.1`, `verify` run 50842179690 passed); main
fast-forwarded; SSH-signed tag v3.5.1 (GitHub: verified); release workflow
run 50844994548 passed. From a fresh download: 12/12 checksums; both HTML
files and the manual byte-identical; attestation (refs/tags/v3.5.1)
verifies for both; no `__pycache__` in the kit. Live demo dd254-interactive
ebe5af2, served by Pages (sha256 1d93e8d2...). Owner, 21 December 2026,
stopped from bulk issuing by "no address for Item 8 FSO": "these contacts must
be recorded in order for issuance. Then you select which contacts you
require." Setting `reqContacts` (`dd254_req_contacts`, 'none' = empty); all
five start required except the Item 8 FSO, which the form never asks for (DD
254 Instructions, Items 8 and 18). `dashDistRequired` returns `missing`
(stops) and `noted` (named in both issuance windows, audited
`issued-without-contact`). Batch check, same day: "the same task order number
and the same subcontractor solicitation number, while also the task order
should flow up to the same prime contract"; all three must match, order
coverage is no longer read, N/A in 2b on both matches, a blank number never
does. This replaces the 18 December choices below. Suite sections 188 (12; 11
fail on v3.5.0) and 186 (rewritten, 16). Full suite **1891/0** on the stamped
build. axe-core 4.10.3: 0 WCAG violations in 64 states. The ISSM brief's
stated size is now 2.0 MB (the documentation gate checks it).

**Earlier release: v3.5.0 (Tool 2.192): the batch check, one
DD-254 per prime contract, and a stop on an old action date**, build
c3e483a4 (demo 90d48cd7), published 2026-12-18 by Claude. Release commit
e182adb (branch `release/v3.5.0`, `verify` run 50326893774 passed); main
fast-forwarded; SSH-signed tag v3.5.0 (GitHub: verified); release workflow
run 50328994008 passed. From a fresh download: 12/12 checksums; both HTML
files and the manual byte-identical; attestation (refs/tags/v3.5.0)
verifies for both; no `__pycache__` in the kit. Live demo dd254-interactive
2f42fa8, served by Pages (sha256 90d48cd7...). Owner, 18 December 2026:
"validate if the task order's reference flow up to the same prime contract.
So that way I only issue 1 254 instead of 2" (chosen: warn and offer to
cancel the extras; follow order coverage; count the prime's Issued DD-254
outside the batch), and a stop when a draft's date is older than today,
"the current day is October 18th, but the original date in that workflow is
like September 26th" (chosen: the action date of the stage, any earlier day,
blocking with "set to today" or a set-aside; read from the record at every
status change, in bulk issue and on the card). Suite sections 186 (10; 9 fail
on v3.4.0, the tenth is a no-overlap case true of both) and 187 (9; all fail
on v3.4.0); the `CLEAN()` fixture and one Revision test now use today's date.
Full suite **1873/0** on the stamped build. axe-core 4.10.3: 0 WCAG
violations in 58 states (52 of v3.4.0 plus batch-check badge, dialog and
old-date finding, light and dark).

**Previous release: v3.4.0 (Tool 2.191): the tool's own dropdown
on every type-to-pick field, and No 18f on templates**, build e891b9af (demo
0628f032), published 2026-12-18 by Claude. Release commit 2225156 (branch
`release/v3.4.0`, `verify` run 50313278960 passed); main fast-forwarded from
dd75451; SSH-signed tag v3.4.0 (GitHub: verified); release workflow run
50315433701 passed. From a fresh download: 12/12 checksums; both HTML files
and the manual byte-identical; attestation (refs/tags/v3.4.0) verifies for
both; no `__pycache__` in the kit. Live demo dd254-interactive 43f390a,
served by Pages (sha256 0628f032...). Owner, 17 December 2026: the dropdowns
"no longer function" (cause: the browser's own datalist popup, not tool
code; chosen fix "Every type-to-pick field"), and "an 18F box ... there's no
fill and it doesn't check it on the form" (chosen: clear 18f whatever put it
there, whenever the template applies). Also fixed: a numeric CAGE or null
library entry emptied every list; four unnamed lists in the template block
editor (found by the v3.4.0 axe sweep). Demo templates now pair with their
security manager. Suite section 185 (12 tests, all fail on v3.3.1); full
suite **1854/0** on the stamped build. axe-core 4.10.3: 0 WCAG violations
in 52 states (40 standard, 6 variant, 6 new: dropdowns open and No 18f
editor, light and dark).

**Previous release: v3.3.1 (Tool 2.190): Save and Capture record
Item 1b**, build 9cec2076 (demo 23ad3a83), published 2026-12-13 by Claude.
Release commit d2faf68 (branch `release/v3.3.1`, `verify` run 49143298936
passed); main fast-forwarded from 80f3618; SSH-signed tag v3.3.1 (GitHub:
verified); release workflow run 49144774017 passed. From a fresh download:
12/12 checksums; both HTML files and the manual byte-identical; attestation
(refs/tags/v3.3.1) verifies for both; no `__pycache__` in the kit. Live demo
dd254-interactive 403f7d4, served by Pages (sha256 23ad3a83...). Owner: "yes, have Save template record Item 1b
too", then "release it as v3.3.1". `ctCaptureData()` sets `data.safe` from the
form's `sfg1b` (blank with no Item 1a or 1b above it), so "Save this language
template" saves the variant for the form's pair; `dashCtCapture` keeps the
pair of a row that has its own Item 1a. Suite section 184 (3 tests, all fail
on v3.3.0); full suite **1842/0** on the stamped build. axe-core 4.10.3: 0 WCAG
violations in the standard 40 states (v3.2.3 rerun also 0) and in 6 new
variant states (both editors, create dialog; light and dark). The v3.3.0 ISSM
brief named v3.3.0 in its axe statement though no sweep was run for v3.3.0;
recorded as a correction in `02_DOCS/RELEASE_ASSESSMENT_v3.3.1.md`. In an
extended run that left the template editor open behind it, the Compare
dialog's scroll panel was flagged scrollable-region-focusable; it passes in
the standard run. Not investigated further.

**Previous release: v3.3.0 (Tool 2.189): Item 1a / 1b template
variants**, build 467b6f82 (demo d9ae9ff6), published 2026-12-13 by Claude on
the owner's instruction ("yes, publish v3.3.0 and update the demo"). Release
commit a81f385 (branch `release/v3.3.0`, `verify` run 49038654024 passed);
main fast-forwarded from 41e5251; SSH-signed tag v3.3.0 at a81f385; release
workflow run 49120023695 passed. From a fresh download: 12/12 checksums; both
HTML files and the manual byte-identical to the local build; the provenance
attestation (refs/tags/v3.3.0) verifies for both; no `__pycache__` in the kit.
Live demo published as dd254-interactive 8e219f5 and served by Pages (sha256
d9ae9ff6...). Owner request: several
versions of each DD-254 template and Contract Type, one per Item 1a / Item 1b
pair, colour-coded, with 1a and 1b chosen on the create screen picking the
matching one. Owner's answers: every valid pair (1b never above 1a, nine
pairs); cover-sheet colours by Item 1a (C blue SF 705, S red SF 704, TS orange
SF 703), with the plain (no-level) template uncoloured; None and N/A are one
"no safeguarding"; a missing variant falls back to the plain template and the
dialog says so (no plain template means nothing is applied); "Make variant"
copies an existing template; a variant fills the form's 1a/1b only where
empty; 1a/1b optional at creation. Helpers `ctVarOf`/`ctVarKey`/`ctVarPick`
beside `ctLevelOf`; `tplChainKey` and `ctDuplicatePairs` include the pair, so
each pair has its own revision chain and variants are not duplicates;
`dashIntakeMatch(prime,order,1a,1b)`; picker colours and sibling swap in
`dashTplChooser`; `np_1a`/`np_1b` in `dashPartyPrompt`; the copy dialog uses
the source's 1a/1b; Contract Type records carry `ctTypeVar` because variants
share a name; CSV gains Item 1a/1b Level columns, and the CSV and pack-import
name keys include the pair. The demo seed now gives its Contract Types their
pairs and adds S/S and TS/TS variants of the Calder contract. Suite section
183 (17 tests); full suite **1839/0** on the stamped build; v3.2.3 fails the
new section. Detail: CHANGELOG, `02_DOCS/RELEASE_ASSESSMENT_v3.3.0.md`,
`02_DOCS/product_planning/IMPLEMENTATION_v3.3.0.md`. The open question (should Save / Capture record
Item 1b) was answered yes and shipped in v3.3.1. No axe sweep was run for
this release.

**Previous release: v3.2.3 (Tool 2.188): a closed template library
is no longer written back over what was added since**, build dd0933a6 (demo
89f53f12), published 2026-12-12. The owner delegated the call ("do what you
think is bets", answering whether to merge the CI branch and when the
data-loss fix ships); Claude chose to ship it at once as a patch release.
Suite 1822/0 on the stamped build (TEST_RESULT.txt). All five gates and
verify_pdflib pass; the kit round-trips byte-identically; both builds pass
the native-browser smoke test; axe shows 0 WCAG violations in 40 states of
the v3.2.3 demo. `verify` (run 49009568046) passed on db90f75 (branch
`release/v3.2.3`); main fast-forwarded from 12a8af5; SSH-signed tag v3.2.3
at db90f75, verified by GitHub; the release workflow (run 49011048211)
passed first time, and `verify` passed on main and on the tag (suite 7.5 to
11.5 minutes on the runners that day; the cap is now 25). From a
fresh download: 12/12 checksums; both HTML files and the manual
byte-identical to the local build; the provenance attestation (ref
refs/tags/v3.2.3, commit db90f75) verifies for both; the kit has no
`__pycache__` and rebuilds the build byte-identically. Live demo published
as dd254-interactive 6f13060 and served by Pages (sha256 89f53f12...). The gitignored working copy
`01_TOOL/dd254.htm` in the main checkout was brought to v3.2.3 the same day,
and v3.3.0 was built from it.

What v3.2.3 changes (detail in the CHANGELOG,
`02_DOCS/RELEASE_ASSESSMENT_v3.2.3.md`, section 182):
  - The defect (found by the CI work on 11 Dec, reproduced in Chrome on
    v3.2.1, same code in v3.2.2): `window.TPL_EDIT` outlives the editor.
    `dashTplEdit` on a change of library and `tplBookItems` (template book)
    saved it again unconditionally, so entries added to that library since
    from outside the editor (tplHarvestPerf on return to the dashboard, a
    Full Backup restore, a colleague pack) were deleted with no message.
  - The fix: `tplEditDropStale(key,arr)` at the top of `tplSave`. A write
    to the buffer's library that is not the buffer itself discards the
    buffer, but only when the editor is hidden (`#tplView`) and nothing is
    unsaved (`TPL_DIRTY`, `TPL_TOUCH_T`). The four save sites are unchanged.
  - Do NOT "simplify" this to "flush only when TPL_DIRTY". That was tried
    first and fails the older test "edits still on screen are what is
    exported": several editor functions (smProgramAdd/Del, ctMgrToggle,
    ctSetClosed and others) change the buffer without `dashTplTouch` and
    rely on the unconditional save on the way out.
  - Known limit, not fixed: an outside write while that library is open on
    screen, or while the editor holds an edit it could not save, keeps the
    buffer and the next save still writes it. No screen route to the first
    was found.
  - Section 182 (6 tests; the first, third and fourth fail on v3.2.2).
    Section 181 (18f on a copy, five rounds) shipped in this release's
    suite; no app change went with it.
  - Driven in Chrome on the v3.2.3 file: Performance / Sub-contractor
    opened and closed with Done, a DD-254 created with a new Item 7
    location, back to the dashboard, Facility opened: the location is still
    in the library, and still there after a page reload.

**UI/UX review only (2026-12-12, Codex):** the owner asked for an assessment,
not implementation. It covered v3.2.2 (source, earlier UX evidence and isolated
DOM checks); nothing in the application or build changed. The review and a
follow-up prompt are kept outside this repository. Its priorities: Checks drawer
focus and jumps, Settings focus and radio groups, field-error associations, a real
Review & Export surface, hidden selection scope, and accurate lifecycle and
progress wording. Not yet compared with v3.2.3 or later. The UX-6, UX-10 and UX-11
decisions remain deferred.

**Previous release: v3.2.2 (Tool 2.187): "Reference Item 11(m):"
headings count, {contract-order} and an AND/comma setting, Item 13 rules by
Item 1a level, 18f from a template on a copy**, build ef0f9ca4 (demo
0e3823e3), published 2026-12-11 on the owner's word ("push the new update";
no name given, so the patch number followed v3.2.1's). Suite 1811/0 on the
stamped build (TEST_RESULT.txt). All five gates and verify_pdflib pass; the
kit round-trips byte-identically; both builds pass the native-browser smoke
test; axe shows 0 WCAG violations in 40 states of the v3.2.2 demo. `verify`
(run 48892994324) passed on 530748f (branch `release/v3.2.2`); main
fast-forwarded from 342acf6; SSH-signed tag v3.2.2 at 530748f, verified by
GitHub; the release workflow (run 48894830123) passed first time. From a
fresh download: 12/12 checksums; both HTML files and the manual
byte-identical to the local build; the provenance attestation (ref
refs/tags/v3.2.2, commit 530748f) verifies for both; the kit has no
`__pycache__` and rebuilds the build byte-identically. Live demo published
as dd254-interactive 19c411b and served by Pages (sha256 0e3823e3...).

What v3.2.2 changes (owner's corrections to v3.2.1, 11 Dec; detail in the
CHANGELOG, `02_DOCS/RELEASE_ASSESSMENT_v3.2.2.md`, section 180):
  - Item 13 reader (`scanItem13` ID/ONE regex): the item letter may be in
    parentheses, so "Reference Item 11(m):", "Ref Item 11(m):", "11(m):",
    "10(e)(1)" count for the box; prose cross-references still don't.
    `dashItem13Parts` (revision report) accepts "Item" and folds 11(m)->11m.
  - 18f on a copy (owner's choice "If the template has it"): the original's
    18f is still cleared before the template is applied; v3.2.1's second,
    unconditional clear after it is gone, so a template's 18f reaches the
    copy (section 162 test restated).
  - E-mail: new `{contract-order}` (2a, else 2b/2c, then " - " task order,
    per DD-254); Settings `mailJoin` (AND default, or commas) applies to
    {contract} and {contract-order}; mailFill accepts hyphenated fields.
  - Item 13 rules: `fcl` condition ("When Item 1a is"), `whole` (whole words
    only), and "+ Add classification-level rules" (1a S: no Top Secret / no
    Confidential; 1a C: no Top Secret / no Secret; warnings, all stages,
    idempotent).
  - TEST_RESULT.txt is the suite's own output: it already starts with the
    BUILD_SHA256 line, so do not prepend another.

**Earlier release: v3.2.1 (Tool 2.186): contract numbers in the
issuance e-mail, template groups, copies without 18f, usability fixes**,
build 76e55c92 (demo d299dcc4), published 2026-12-08 on the owner's word
("push the new update ... name is 3.2.1"). Suite 1805/0 on the unstamped
build, then 1805/0 on the stamped build (TEST_RESULT.txt). All five gates and
verify_pdflib pass; the kit round-trips byte-identically; both builds pass
the native-browser smoke test; axe shows 0 WCAG violations in 40 states of
the demo. `verify` (run 48112960351) passed on 9f8e94b (branch
`release/v3.2.1`); main fast-forwarded from 2314946; SSH-signed tag v3.2.1 at
9f8e94b, verified by GitHub. The release workflow (run 48115093562) failed
its first attempt in the smoke test and passed when re-run on the same
commit; `verify` passed on the tag and timed out on main (CI notes below).
From a fresh download: 12/12 checksums; both HTML files and the manual
byte-identical to the local build; the provenance attestation (subjects
76e55c92 and d299dcc4, ref refs/tags/v3.2.1, commit 9f8e94b) verifies for
both; the kit has no `__pycache__` and rebuilds the build byte-identically.
Live demo published as dd254-interactive 6859bf4 and served by Pages
(sha256 d299dcc4...). The rule catalog differs from v3.2.0's only in its
version line. The working copy `01_TOOL/dd254.htm` is this release.

What v3.2.1 changes (detail in the CHANGELOG,
`02_DOCS/RELEASE_ASSESSMENT_v3.2.1.md` and `UX-BACKLOG.md`):

- Owner requests, 8 Dec. `{contract}` in the issuance e-mail wording is
  "2a - 2b" (2c when there is no 2b), several joined with " AND "; new
  `{order}` field; built-in wording unchanged. Template Language screen:
  each prime group headed by its contract number alone with a rule between
  groups; a new task-order template is named "<order type> <number> -
  <prime number>". A copy never carries Item 18f, even when rebuilt from a
  template that names one (supersedes that part of v2.26.0). Owner decided:
  existing templates are not renamed, the 2a field stays in each row, the
  built-in e-mail wording is left alone.
- UX loop (owner's goal: faster, clearer, more responsive), ten items, tests
  in sections 169 to 179: dialog capped at the window (UX-1); step change
  announced (UX-2); `uiNotice()` for four success messages (UX-3); top bar on
  one row (UX-4); check counts announced once through `#checkAnnounce`
  (UX-5); `uiAlert` defined, it never had been (UX-7, owner approved);
  dashboard returns to the draft just left (UX-8); dismissing a notice
  returns the focus (UX-9); template text areas and labels (UX-12); Facility
  row wraps below 1000px (UX-13).
- The suite stubs `uiAlert` at boot; section 175 uses the real one
  (`REAL_UI_ALERT`). Three tests restated: the recount result is a notice,
  a copy rebuilt from a template has no 18f, `{contract}` is the pair.
- Need the owner: UX-6 (route about ninety native alerts to the themed
  dialog), UX-10 (Undo instead of a confirm on hold and distribution
  deletes), UX-11 (backup counter counts an open-and-leave as a change).

CI notes (worked 2026-12-11 on branch `ci/smoke-flake-suite-cap`; rebased onto
593b41f and merged to main as 12a8af5 on 2026-12-12 on the owner's word
"merge the CI fix branch"; no build was changed):

- Smoke test: cause found, fixed in `browser_smoke.js`. The script fired a
  `change` event in the Facility editor, which starts the editor's 600 ms
  save timer, then left with `showFormView()`, which cancels nothing. The
  timer saved whatever the editor held when it came due. In release run
  48115093562 that was inside the await of the DD-254 Template Language seed
  (then line 454): the two templates of the step before went back over the
  seed, order 0021 was never created, and line 470 threw. Locally that
  stretch takes about 350 ms and the next save cancels the timer first, so it
  never failed here. Holding the seed until the timer was due failed 3 of 3
  with the CI message; CPU throttling at 1.4x through CDP failed 1 of 16. The
  script now leaves the editor through `dashTplLeave()` (`editorSettle`),
  there and before the seed. After: the forced case passes 3 of 3, throttled
  runs 10 of 10, and 20 of 20 on each of the build and the demo.
- Suite time: the 10-minute cap was inside the suite's normal range. The
  suite step took 279 s to 579 s in the passing runs among the last 40
  `verify` runs, and the suite took 11 min 50 s in the v3.1.0 release run and
  10 min 24 s in the v3.2.1 re-run. Three runs hit the cap, each still
  passing tests when cut off: the v2.27.0 tag (run 47549079184, on its last
  test), 2314946 (1475 of 1778) and 9f8e94b (1718 of 1805). The suite is
  compute-bound: CPU time is 98% of wall time, waiting is 8 s in all, and 85%
  is `document.querySelector`/`querySelectorAll` inside jsdom (180,000 calls
  at about 2 ms each over a 2,800-element page, most of them from `run()`).
  No single test is the cause; the two slowest take 53 s between them.
  Limits raised: `verify.yml` suite step 10 to 25 and job 25 to 40;
  `release.yml` checks step 20 to 35 and job 30 to 45. A stuck assertion is
  still reported by the harness's own 30-second limit. Not done, owner's
  call: a newer jsdom (29.1.1 is locked, 31.2.0 is published) may be faster
  and needs its own full run; splitting the suite across cores needs sections
  that do not share state.
- Found on the way, in the application; FIXED in v3.2.3 (see the top of
  this file; the fix is in `tplSave`, not the one proposed below):
  `dashTplEdit` saves the previous library's editor buffer whenever a
  different library is opened, edited or not, and nothing clears that buffer
  when the editor closes. Entries added to the first library in between from
  outside the editor (a performance location harvested from a draft, a Full
  Backup restore, a colleague pack) are deleted with no message. Reproduced
  in Chrome on v3.2.1: open Performance/Sub, Done, save a location from the
  form, open Facility; the location is gone from memory and from IndexedDB.
  Smallest fix: flush in `dashTplEdit` only when `TPL_DIRTY` or `TPL_TOUCH_T`,
  and clear the timer when the buffer is replaced. Needs the owner to
  schedule it, with a test for those four steps.

**Previous release: v3.2.0 (Tool 2.185): issuance e-mail wording,
spawned DD-254s dated, Section 508 and HTML reports**, build 36dbb5b5 (demo
1ec555a4), published 2026-12-07 on the owner's go-ahead ("rerun the suite and
publish v3.2.0"). Pre-release suite 1778/0 on the unstamped build, then
1778/0 on the stamped build (TEST_RESULT.txt). All five gates and
verify_pdflib pass; the kit round-trips byte-identically; both builds pass
the native-browser smoke test. `verify` (run 47971550564) passed on 695b3d7
(branch `release/v3.2.0`); main fast-forwarded from b4f30b7; SSH-signed tag
v3.2.0 at 695b3d7, verified by GitHub; the release workflow (run
47972892130) and `verify` on main and on the tag passed first time. From a
fresh download: 12/12 checksums; both HTML files and the manual
byte-identical to the local build; the provenance attestation (subjects
36dbb5b5 and 1ec555a4, ref refs/tags/v3.2.0, commit 695b3d7) verifies for
both; the kit has no `__pycache__` and rebuilds the build byte-identically.
Live demo published as dd254-interactive 46d7626 and served by Pages
(sha256 1ec555a4...). The rule catalog differs from v3.1.0's only in its
version line. The ISSM brief's Section 508 limit now describes the axe
audit and still says no VPAT/ACR or screen-reader test exists.

**Previous release: v3.1.0 (Tool 2.184), the interface redrawn**,
build c9aa9dcf (demo ffe710d3), published 2026-12-07 on the owner's go-ahead
("Yes, build release", then "Yes, publish v3.1.0"). `verify` (run
47915458303) passed on 6427bc6 (branch `release/v3.1.0`); main fast-forwarded
from a8813ab to it; SSH-signed tag v3.1.0 at 6427bc6, shown as verified by
GitHub; the release workflow (run 47917528629) passed on its first run, as
did `verify` on main and on the tag. Verified from a fresh download: 12/12
checksums; both HTML files and the manual byte-identical to the local build;
the fact sheet, ISSM brief, release assessment and implementation notes are
v3.1.0's; the provenance attestation (subjects c9aa9dcf and ffe710d3, ref
refs/tags/v3.1.0, commit 6427bc6) verifies for both; the kit has no
`__pycache__` and rebuilds the build byte-identically; both downloaded builds
pass the native-browser smoke test. Live demo published as dd254-interactive
007c1f7 (staged blob checked against the release demo first) and served by
Pages (sha256 ffe710d3...). The main checkout was fast-forwarded to 6427bc6
and its working copy `01_TOOL/dd254.htm` set to this release.

At packaging: 1747 assertions, 0 failures (17 new in section 166, which all
fail against v3.0.2; one restated, the layout-switch test, which now reads the
button marked on). check_scripts, check_release_tools, check_documentation,
check_manifest and verify_pdflib pass; the rule catalog differs from v3.0.2's
only in its version line.

What v3.1.0 changes: appearance and where controls sit, nothing stored,
checked or exported. Owner's three decisions: navy and slate; the form stays
on light paper in the dark theme with the grey frame removed; instruction
panels start closed with one "Show all instructions" control.

- Inline icon sprite (`#icoSprite`, `ic(name)`); `--paper*` tokens give the
  form sheet its own light values (`:root,.fw`), dark values stay inside
  `#themeSheet`'s single `@media screen`.
- `#wizardProgress` moved into the section list; `#wizViewBtn` is a
  two-button group marked with `aria-pressed`; `#instAllBtn`; `#stepBar`
  under the form. `showStep` no longer opens instruction panels on a first
  visit and `dd254_seen_steps` is no longer written.
- `rpCountsSync()` puts the outstanding count on the Cross-checks tab;
  below 1180px the right panel is a drawer (`rpDrawer`, `#rpDrawerBtn`).
- Dashboard: `.dash-tiles` are the five filter buttons, `.dash-kpis` plain
  figures; `select.dash-status` on the card; Delete is `.dash-menu-danger`,
  last in `#cardMenu_<id>`. Template editor: `.tpl-head` with breadcrumb,
  `#tplKindSel`, `#tplIoMenu`.
- Kept only because tests or code read them: `toggleRpanel`,
  `.rpanel-toggle`, `.panel-col.collapsed`, and four character marks (CUI
  lock, attachment clip, backup warning, countersigned tick).

Open, the owner's call (all listed under Limits in
`02_DOCS/RELEASE_ASSESSMENT_v3.1.0.md`): the browser's Print of the working
form is about 0.2% longer because the new field padding is not screen-only;
the drawer does not trap focus; the quiet card pickers' border is below 3:1
until pointed at; badges, dialogs and exported reports were not restyled.

Not part of this release: branch `draft/ui-modernization` (d8bc2e3, local,
never pushed) holds the draft's phase commits and its working copy under
`01_TOOL/ui_draft_wip/`; the release was cut from main with the finished
bytes, so that branch can be deleted. The manual
PDF has carried two characters outside WinAnsi (U+2192, U+2715) since before
this release; `manual_source/README.md` says to remove them.

**What v3.2.0 changes (released 2026-12-07; built on v3.1.0): issuance
e-mail wording and spawned-DD-254 dates.** Owner asked: subject and message of Open e-mail
editable in Settings, a subject built from the DD-254s being issued ("XYZ AND
from the workflow Prime A - Solicitation (or Subcontract B)"), and a spawned
Original/Revision/Final dated today on the dashboard ("Current Date -
Original/Solicitation date"). Section 167 (11 tests; 1758 pass):
- Settings `issueMail` (type `mail`): localStorage `dd254_mail_subject` /
  `dd254_mail_body`, blank = built-in wording; fields {template} (via
  `dashCopyTplLabel`), {stage}, {type} (`ctType`), {title}, {contract},
  {requestor}, {contractor}, {count}, {attachments}; several DD-254s list
  each distinct value once; unknown fields left as typed. (CUI)(CUI)(CUI)
  stays automatic; a custom body without {attachments} gets the list
  appended. Changes audited `setting-changed`; rides in Full Backup.
  `mailSubjectFor` feeds `dashIssueMailMany`; `dashMailBody` honours the body.
- Dashboard: a chain is grouped (and "Date created" sorted) by its NEWEST
  member's `createdAt` (`newest()` in `dashRenderCards`); batches still sit
  under `batch.at`. A spawned card shows "created D · from the <Stage> issued
  D" (parent `issuedAt`, else "of" its `createdAt`).
- Section 508 (owner: "yes, fix them and use HTML versions for the PDFs";
  WCAG 2.0 A/AA). Section 168 (17 tests); suite 1775 pass, 0 fail.
  - Tiles (4.1.2): the 28 `.cbi` tiles lost `tabindex`/`onkeydown`; each
    tile's own checkbox/radio is the keyboard target (`cbiA11y`, named by
    `.ck` via aria-labelledby, described by `.cd`). Space/Enter on it are
    cancelled and sent to `tile.click()`, so the tile handler still toggles
    exactly once; pointer-events:none stays. `.dis` tiles: tabIndex -1 and
    aria-disabled (`cbiSyncDis`, from a MutationObserver). Section 84's
    test updated (it asserted tabIndex -1). `completionGo` focuses the
    tile's input. A role on the tile was rejected: it would hide the nested
    date fields and links from assistive technology.
  - Keyboard (2.1.1): `a11yClickables` gives span[onclick] badges/chips
    (NISS, distribution, #backupStatus) role=button + tabindex 0; one
    document keydown handler clicks them on Enter/Space.
  - Dialogs (2.4.3, 4.1.2): every `.dlg-ov`/`.ui-modal-ov` gets role=dialog,
    aria-modal, a name from its first bold title, initial focus (text field,
    else the box), a Tab trap on the topmost one, and focus return to the
    opener (re-found by id/onclick if the card list re-rendered). Never
    overrides an existing role/name or a handled Tab.
  - Labels: `#perfOrgSel`, Settings `.set-num`/`.set-text`. Minor: status
    tiles drop the mismatched aria-label (text now "1 Draft"; two older tests
    updated), `.cal-btn` min 28x24, `.rpanel` h4/h5 get aria-level 3/4,
    `#dashView` role=main, skip link goes to whichever main is showing.
  - HTML editions of the three pdf-lib reports (untagged PDFs): shared
    `a11yReportDoc`/`a11yReportSave`; `dashCompareHtml` + "Export HTML change
    report (accessible)" beside the PDF; `tplBookHtml` + `tplBookExport('html')`
    + "HTML (accessible)" button; `coPackageHtmlSave` + gov:html/prime:html in
    the review-package menu. `coPackageHtml` label cells are now
    `<th scope="row">`, it has `<main>`, footer #888 -> #5f6670. PDFs kept.
  - Lighthouse snapshot accessibility 100 on dashboard, form (Item 11),
    Settings and all three HTML reports (was failing heading-order,
    label-content-name-mismatch, unlabelled select/number). Native-browser
    smoke passes every functional assertion on the working build
    (`releaseOk` false only because `dd254.htm` has no version in its name).
  - Full axe-core 4.10 pass (WCAG 2.0/2.1 A+AA + best-practice) in headless
    Chrome on the demo: 40 states (dashboard, Settings, steps 0-7 in light
    and dark, 20 dialogs), plus a manual contrast measurement of every node
    axe could not resolve, placeholders and pseudo-element badges. It found
    three real failures, now fixed: the distribution dialogs' unnamed
    checkbox/select per row (`<label for>` + "Sent to, …"/"How sent, …"
    aria-labels), `<aside role=tabpanel>` (now a div), and the Settings
    e-mail preview at 1.15:1 in dark mode (undefined `--surface-2` fell back
    to a light surface; now `var(--bg)`/`var(--ink)`). Result: 0 WCAG
    violations; left are best-practice only (`region`, `page-has-heading-one`,
    `label-title-only` on title-named card controls). The three HTML reports:
    0 WCAG violations. Section 168 gained 3 tests. Early "4.4:1" contrast hits
    were the step fade-in, not the colours (4.95:1 settled). Not done: a
    screen-reader pass (NVDA/JAWS) and a formal VPAT/ACR.

**Previous release: v3.0.2 (Tool 2.183), Unbatch and stacked batch
cards**, build 77f30ca3 (demo aa8b8529), published 2026-12-07 on the owner's
go-ahead ("yes, stack them and publish v3.0.2"). `verify` passed on 7f56dff
(branch `release/v3.0.2`); main fast-forwarded from 8404188 to it; SSH-signed
tag v3.0.2 at 7f56dff; the release workflow passed on its first run. Verified
from a fresh download: 12/12 checksums; both HTML files byte-identical to the
local build; the provenance attestation (ref refs/tags/v3.0.2, commit 7f56dff)
verifies for both; the kit has no `__pycache__` and rebuilds the build
byte-identically; both downloaded builds pass the native-browser smoke test.
Live demo published as dd254-interactive 3583c2a (staged blob checked against
the release demo first) and served by Pages (sha256 aa8b8529...).

At packaging: 1730 assertions, 0 failures (9 new in section 165, none
restated). check_scripts, check_release_tools, check_documentation,
check_manifest and verify_pdflib pass.

What v3.0.2 changes. Owner, 2026-12-07: "There needs to be a way to 'unbatch',
as well as batch"; shown the result, "yes, stack them and publish v3.0.2".

- `dashBatchTakeOut(ids,why)` is the one path out of a batch (the Batch
  dialog's "take out" now uses it too): it deletes `rec.batch` and strips the
  `batch` tag from that batch's OPEN holds, so a held request stays Blocked
  with the hold as its own; unbatching never releases a hold.
- `dashBatchUnbatch(id)`: Unbatch on the batch header; confirm (with a note
  pointing to Release batch when the batch is on hold), audit
  `batch-unbatched`. `dashBatchUnbatchSelected()`: Unbatch in the selection
  bar; any requestors; roots resolved from Revisions; says so when nothing
  selected is batched.
- `.dash-batch-cards` is a flex column (was a 360px auto-fill grid), so cards
  inside a batch stack like the main list.

**Release before that: v3.0.1 (Tool 2.182), stacked dashboard cards and
larger new-draft buttons**, build 400100b4 (demo e61e5962), published
2026-12-07 on the owner's go-ahead ("Yes, publish v3.0.1"). `verify` (run
47839445160) passed on 53b058b (branch `release/v3.0.1`); main fast-forwarded
from ce2e9f7 to it; SSH-signed tag v3.0.1 at 53b058b; the release workflow
(run 47841198988) passed on its first run. Verified from a fresh download:
12/12 checksums; both HTML files and the manual byte-identical to the local
build; the attached fact sheet, ISSM brief, release assessment and
implementation notes are v3.0.1's; the kit has no `__pycache__` and rebuilds
the build byte-identically; the provenance attestation (subjects 400100b4 and
e61e5962, ref refs/tags/v3.0.1, commit 53b058b) verifies for both; both
downloaded builds pass the native-browser smoke test. Live demo published as
dd254-interactive 24b8e71 (staged blob checked against the release demo
first) and served by Pages (sha256 e61e5962...). Details are
under the v3.0.1 heading below.

**Earlier release: v3.0.0 (Tool 2.181), the SF-328 design**, build
0992f137 (demo d9aea91a), published 2026-12-07 on the owner's go-ahead ("go
ahead and publish v3.0.0"). `verify` passed on 541892f (branch
`release/v3.0.0`); main fast-forwarded from 416442f to it; SSH-signed tag
v3.0.0 at 541892f; the release workflow (run 47824782466) passed on its first
run. Verified from a fresh download: 12/12 checksums; both HTML files and the
manual byte-identical to the local build; the attached fact sheet, ISSM brief,
release assessment and implementation notes are v3.0.0's; the kit has no
`__pycache__` and rebuilds the build byte-identically; the provenance
attestation (subjects 0992f137 and d9aea91a, ref refs/tags/v3.0.0, commit
541892f) verifies for both; both downloaded builds pass the native-browser
smoke test. Live demo published as dd254-interactive 908bfec (staged blob
checked against the release demo first) and served by Pages (sha256
d9aea91a...). Details of the work are under the v3.0.0 heading below.

**Earlier release: v2.28.0 (Tool 2.180)**, build 6432fd80 (demo
cc30ef54), published 2026-12-06 on the owner's go-ahead ("go ahead and publish
v2.28.0"). `verify` passed on 56494bc (branch `release/v2.28.0`), main
fast-forwarded to it, SSH-signed tag v2.28.0 at 56494bc; the release workflow
passed on its first run. Verified from a fresh download: 12/12 checksums; both
HTML files byte-identical to the local build; the provenance attestation (ref
refs/tags/v2.28.0, attested commit 56494bc) for both; the kit rebuilds the
build byte-identically; both downloaded builds pass the native-browser smoke
test. Live demo published as dd254-interactive e9c442a (staged blob checked
against the release demo first) and served by Pages (sha256 cc30ef54...).

At packaging: 1720 assertions, 0 failures (13 new in section 164, none
restated). check_scripts, check_release_tools, check_documentation,
check_manifest and verify_pdflib pass.

**v3.0.1 (Tool 2.182), stacked dashboard cards and larger new-draft buttons
(branch `claude/sf328-design-redesign-88e1d1`; published 2026-12-07, see
above).** Owner
requests after seeing v3.0.0: "these shouldn't appear side by side, they
should be stacked on top of each other" and "The New Original and New
solicitation buttons should also be larger"; then "Yes, publish v3.0.1".

- `.dash-grid` is one flex column (12px gap), as v2.28.0 listed the cards;
  v3.0.0's 360px auto-fill grid and its `grid-column:1/-1` span rule are gone.
  Revisions stay indented under their parent; day headings span the list.
- `.dashbar .dash-new` (15px, weight 600, padding 10px 16px) on New
  Solicitation and Original (no solicitation): 42px tall, was about 30px. The
  search box starts at 200px (was 220px) so the toolbar, Manage included,
  stays on one line at 1280 and 1440 pixels; at 1024 Manage wraps.
- Build 400100b4 (1,895,992 bytes), demo e61e5962. The diff from v3.0.0 is
  those rules, one comment, the two buttons' class lists, the title and the
  two version constants; no script changed. 1721 assertions, 0 failures (none
  added or restated); script blocks 21/21; smoke passes on build and demo.
  Screenshots: `.work/redesign/stacked/`.
- Earlier the same day, at the owner's request that the HTML be "stored
  locally too, like the DD-254 workflow", the main checkout
  (`C:\Users\darin\src\dd254-interactive-source`) was fast-forwarded to main
  and its working copy `01_TOOL/dd254.htm` set to the current release.

**v3.0.0 (Tool 2.181), the SF-328 redesign (branch
`claude/sf328-design-redesign-88e1d1`; published 2026-12-07, see above).** Owner request (December 2026):
"Redesign DD-254 Interactive so it looks and works like SF328 Interactive" -
design only, no behaviour, storage, rule or export changes. Owner's answers:
the language column becomes a right-panel tab; a plain "This DD-254" card
replaces the dark DoD header; the release is v3.0.0; no new behaviour. The
work was built in `01_TOOL/redesign_wip/dd254_redesign.htm`, outside the
build glob, and is now `01_TOOL/DD254_Interactive_v3.0.0.HTM`.

- Phase 1 (f83ab45): SF-328's tokens are the only palette; dark theme is a
  token swap; the form (`.fw`) keeps the light tokens so it stays white.
- Phase 2 (a259d33): SF-328 shell (top bar, notice) and dashboard; 79 old
  rules retired. 1720/0, smoke passes on build and demo.
- Phase 3 (de21358): SF-328's form layout. Grid 210px / flexible / 340px, one column
  under 1180px (the panel's collapse toggle moved from 1080px to match).
  `#wpDots` is the section list (`renderWpDots` emits named buttons, same
  `showStep` handler and error counts); `#draftBar` is the formbar (title,
  Rename, Previous/Next inside `#wizardNav`, Export, More exports, which now
  also holds Save/Load Draft Workspace); the "This DD-254" card opens step 1
  and holds `#toolVer`, `#releaseVer`, `#sapFlag`, `#clsSel`. The panel holds
  the guide search and three tabs (`rpTab`, not stored): Cross-checks
  (`#rpanelValidation`), Language (`#workflowLeftBanner`, moved in), Guides &
  checklist (`#rpanelChecklist`). Marking bars run the full width;
  instructions read as SF-328's help text with sentence-case rule notes.
  Restated tests: section 68's heading text, section 131's rail-width test
  (now: the rail is a tab of the panel) and title, and the OMB-line test
  (reads the card's form line, not the first h1, which is now the draft
  title); one test added (the tab swaps panes and stores nothing). 1721/0,
  smoke passes on build and demo.
- Phase 4 (59b1dc3): SF-328's components. Findings (`.check-item`, `.alert`) are its
  `.find` notes, a coloured rule on a tinted ground; Item 3's 3a/3b/3c state
  and the counts are chips with a progress bar; the guides, contract-type,
  email and attachment lists are cards on tokens; panel headings are
  sentence case; Settings is one card per setting plus an "About this build"
  table (release from `releaseLabel()`); `uiModal`, `uiChoice` and the batch
  and terms dialogs are its `.modal`, other dialogs take its backdrop. The
  old per-component dark overrides and their `!important` pair retired.
  Restated tests: the settings-row count (`#settingsView .set-card`) and the
  CAV Apply button's state (`dash-btn-primary` and `.cav-tick`, not inline
  colours). 1721/0, smoke passes on build and demo.
- Phase 5 (aeab1c7): inline styles to classes. Style attributes 1,251 (v2.28.0) to
  305, `style.cssText` 62 to 16, inline colour and font writes 61 to 11 (the
  marking banners' fixed colours and three token writes). What JavaScript
  wrote inline is now SF-328 utility classes (`u-*`, on its tokens and
  spacing scale; each selector repeats its class, `.u-x.u-x`, so it outranks
  element-qualified rules such as `input[type=text]` the way the inline style
  did) and dialog classes (`.dlg-ov`, `.dlg-box`); status lines take a tone
  through `uTone(el,t)`, selected option cards `u-sel`, duplicate template
  rows `u-dup`. Left inline: `display:none`/`block`, which scripts toggle and
  tests read, per-element geometry, and the exported reports. In passing, the
  "Copy Attachments" button's malformed style attribute (no opening quote,
  shipped in v2.28.0) became `class="btn small"`. Dialogs are dark cards in
  the dark theme now, not white boxes. Restated tests (the property moved
  from an inline style to a class, read as computed or as a class): the copy
  dialog scrolls, template rows wrap, a closed contract's label is red.
  1721/0, smoke passes on build and demo.
- Stylesheet clean-up (d49482c): the page's CSS is one sheet (`#sf328Design`) plus
  `#themeSheet`, which holds only the dark tokens (12 page `<style>` blocks in
  v2.28.0, 2 now). Rules no element or script uses were removed (`ebtn`,
  `tplcard*`, `clause-*`, `dash-actions-*`, `sigbox` and others); the inputs,
  guide, template-picker, completion and clause-tag rules read tokens.
  `!important` in the sheets 248 to 28, each with a comment saying why (print
  and dark-mode hiding, the collapsed panel, the dashboard mode switch).
  Advisory chips use SF-328's toned `.chip`; "+ Add rule" is a `btn`. Style
  attributes 303, `cssText` 14. Checked by a lockstep computed-style diff of
  every element before and after in both themes and print (only the intended
  token changes), a dark-theme audit (no light ground left in the chrome), and
  export parity with v2.28.0 on one fixed record (official PDF, XFA, worksheet
  and CO HTML byte-identical; notes report and CO PDFs differ only in their
  timestamps). 1721/0, smoke passes on build and demo.
- Release v3.0.0, first packaged (6a184b6): build 8cd7f163 (1,894,159
  bytes), demo 6e55d33c, Tool
  2.181; title and `RELEASE_VERSION` from one constant as before. The demo seed
  is unchanged (the demo banner keeps its one commented `!important` rule).
  1721 assertions, 0 failures (`TEST_RESULT.txt`); script blocks 21/21; smoke
  passes on build and demo. CHANGELOG, manual (`content.py`: v3.0.0 changes,
  top bar, Settings, section list, the right panel's tabs replacing "4.3 The
  right-hand validation panel", Live Validation, the backup chip, the Language
  tab for the side panel; both PDF copies rebuilt and identical), fact sheet,
  ISSM brief (still about 1.8 MB), rule catalog, SBOM, BUILD_FACTS, manifest,
  `RELEASE_ASSESSMENT_v3.0.0.md` and `IMPLEMENTATION_v3.0.0.md`. Export
  parity rerun on the v3.0.0 build: official PDF, XFA and worksheet
  byte-identical to v2.28.0's; the CO package differs only in the release
  name it prints, the notes report and CO PDFs in their timestamps.
  check_scripts (every build), check_release_tools, check_documentation,
  check_manifest and verify_pdflib pass; the new build and demo parse (21 and
  22 script blocks). Committed bytes re-hashed: build 8cd7f163, demo
  6e55d33c. Before and after screenshots: `.work/redesign/after/` and
  `.work/redesign/compare/` (git-ignored). Fifteen tests restated across the
  phases, one added; each restatement is in its phase commit.
- Status tiles restored (owner feedback on the package, 7 December 2026: "I
  did like the status's being larger and color coded"). The dashboard's status
  counts are large tiles again, as in v2.28.0, built from SF-328's card (1px
  `--line`, 8px radius, its type scale): the count in the status colour and a
  4px left edge in it, Draft `--muted`, Blocked `--err`, Ready to sign
  `--ok`, Issued `--info`, Cancelled a new `--cancelled` token (v2.28.0's
  maroon #7a4038 in light, #cf9d96 in dark, so closed work does not read as
  Blocked), Total a filled `--navy` tile, the average a plain tile. Same
  `#dashStatusCounts`, counts and `dashSetStatusFilter` click; the active tile
  has an inset ring and `aria-pressed`, and each status tile an `aria-label`
  ("1 Blocked"). No test pinned the chip markup, so none was restated. Still
  v3.0.0 / Tool 2.181: build 0992f137 (1,895,919 bytes), demo d9aea91a. 1721
  assertions, 0 failures (`TEST_RESULT.txt`); script blocks 21/21; smoke
  passes on build and demo; check_scripts (every build), check_release_tools,
  check_documentation, check_manifest and verify_pdflib pass. Facts,
  manifest, rule catalog and
  SBOM regenerated; CHANGELOG, RELEASE_ASSESSMENT and IMPLEMENTATION describe
  the tiles; the manual already called them chips and was not changed.
  Screenshots: `.work/redesign/after_tiles/`,
  `.work/redesign/compare/*_01_dashboard_top_tiles.png`.
- Published 2026-12-07 on the owner's go-ahead; the release documents were
  dated 7 December first (541892f). See the top of this file.

**After v2.28.0, not released (branch `fix/notices-and-smoke-diagnostics`).**
Two defects found while building the SF-328 tool on this pattern, fixed at
the owner's request ("fix the DD-254 defects too"). Neither touches a build.

- **The tslib notice was misquoted.** `THIRD_PARTY_NOTICES.md` said its quote
  was "present verbatim in the shipped file", but it quoted tslib's later
  0BSD grant ("Permission to use, copy, modify...") joined to the Apache
  disclaimer. The bundle carries the Apache-2.0 header ("All rights reserved.
  Licensed under the Apache License..."). The quote is now the build's exact
  block, and `check_documentation.py` fails if it is ever not in the newest
  build as quoted (shown to fail on the old text). The notices file is not a
  release asset, so no published release needs correcting.
- **The smoke test's start-up diagnostics were built too early.**
  `browserDiagnostics()` was evaluated as the port wait's label, before Chrome
  had written anything, so a timeout always read "chrome said nothing". It is
  now read when a wait gives up; Chrome's exit is tracked and ends the wait at
  once ("Chrome exited (code N) before opening DevTools"); the port wait is
  60s instead of 15s, for cold starts on a runner. SF-328's CI failed exactly
  this way once on a green commit. Proved with `DD254_BROWSER_PATH` set to
  node: fails in 4s showing exit code 9 and the stderr lines. Release and demo
  pass locally.

What v2.28.0 changes.

- **Batches.** Owner request 2026-12-05: "I want the ability to click a block
  to 'batch' requests from a single person ... rather than renaming the
  request B1 and B2." Owner chose: select the cards and press Batch; one
  collapsible header per batch; auto name, editable; hold/release the batch
  and move between batches (a batch report was offered and not chosen).
  Design: `rec.batch={id,n,name,at}` on the ROOT record of each chain (spawn and copy
delete it); `dashBatchSelected` (one requester per batch, roots resolved from
any selected card), `dashBatchDialog` (new / move into / take out),
`dashBatchRename`, `dashBatchHold` (one reason, an ordinary hold tagged
`batch:id`, locked statuses skipped), `dashBatchRelease` (clears only holds
tagged with that batch; Draft only when no other hold is open),
`dashBatchHtml` (header + members; under "Recently edited" grouped by the
batch's received date). Search text includes the batch label.
- **Readable selection-bar buttons.** Owner report 2026-12-06 (screenshot):
  Issue selected / Export selected / Clear selection were white text on the
  browser's default light-grey button, because `.dash-btn` set `color:#fff`
  but a background only inside `#dashCards` and `.rpanel`. The base rule now
  carries `background:var(--dcsa-slate)` (every other dash-btn sets its colour
  inline, which still wins), `.dash-sel-bar .dash-btn` is pinned with
  `!important`, and `.dash-btn.dash-btn-danger` gets crimson everywhere. Last
  test of section 164 guards it.

Previous release: **v2.27.0 (Tool 2.179)**, build 0672a018 (demo
00b6c201), published 2026-12-05 on the owner's go-ahead ("Commit, tag and
publish"). `verify` passed on 22423fc (branch `release/v2.27.0`), main
fast-forwarded to it, SSH-signed tag v2.27.0 at 22423fc; the release workflow
passed on its first run. Verified from a fresh download: 12/12 checksums; both
HTML files byte-identical to the local build; the provenance attestation
(official 0672a018..., demo 00b6c201..., ref refs/tags/v2.27.0, attested
commit 22423fc); the kit holds no bytecode and rebuilds the build
byte-identically; both downloaded builds pass the native-browser smoke test.
Live demo published as dd254-interactive ede5dbe (staged blob checked against
the release demo first) and served by Pages, byte-identical to the attested
demo asset (sha256 00b6c201...).

At packaging: 1707 assertions, 0 failures (10 new in section 163, none
restated). check_scripts, check_release_tools, check_documentation,
check_manifest and verify_pdflib pass; the Settings editor and the finding it
raises were photographed in headless Chrome with fictional data.

What v2.27.0 changes. Owner request, 3-4 December 2026, after the templated
standard-language draft (fill-in fields and variants) was shown and declined:
"custom warnings for text in block 13 based on something be a solicitation vs
original defined within the settings". Owner chose both kinds of rule,
severity per rule, and all four stages.

- **Item 13 rules (Settings, `SETTINGS_DEFS` key `i13Rules`).** localStorage
  `dd254_i13_rules`, a JSON array cleaned on every read and write by
  `i13RuleClean` to `{id,label,kind:'must'|'mustnot',text,stages:[sol|orig|
  rev|final],severity:'warn'|'block'}`. Phrase match after `i13RuleNorm`
  (case, whitespace, curly quotes, dashes folded). A rule with no wording or no
  stage checks nothing. Every edit audited (`setting-changed`). Rides in
  `settingsExport`/`settingsImport`, so in a Full Backup.
- **Findings.** `i13RuleFindings()` returns `{block,warn}`. The validation pass
  pushes blocking ones into errors BEFORE the dismissal filter (so they set
  aside with a reason) and warnings into recommendations; the prep worksheet
  does the same with `must`/`warn`. `i13RuleMessage` depends only on the rule
  and the stage, so a set-aside survives edits to the surrounding text.
- **Stage.** `window.DD254_STAGE` is set from `dashStageOf(rec)` in `dashOpen`
  and the post-upgrade recount, cleared in `resetFormFields`;
  `i13RuleStageForForm` falls back to the solicitation marking, then Item 3.
  (Note: `slScenarioForForm` calls `DASH.stageOfCurrent`, which is defined
  nowhere, so that branch never runs and it always reads the form. Not
  changed here.)

Previous release: **v2.26.0 (Tool 2.178)**, build 5cb15dc9 (demo
209d0261), published 2026-12-02 on the owner's go-ahead ("go ahead and publish
v2.26.0"). `verify` passed on 778b5ea (branch `feature/v2.26.0-tpl-dropdown`),
main fast-forwarded to it, SSH-signed tag v2.26.0 at 778b5ea (GitHub reports
the signature valid); the release workflow passed on its first run. Verified
from a fresh download: 12/12 checksums; both HTML files byte-identical to the
local build; the provenance attestation (official 5cb15dc9..., demo
209d0261..., ref refs/tags/v2.26.0, attested commit 778b5ea); every attached
document is v2.26.0 / 2.178; the kit holds no bytecode and rebuilds the build
byte-identically; both downloaded builds pass the native-browser smoke test.
Live demo published as dd254-interactive 579542b (staged blob checked against
the release demo first) and served by Pages, byte-identical to the attested
demo asset.

At packaging: 1697 assertions, 0 failures (14 new: section 161, the list,
nine; section 162, the copy, five; 10 restated, listed in
RELEASE_ASSESSMENT_v2.26.0.md). check_scripts, check_release_tools,
check_documentation, check_manifest and verify_pdflib pass; the smoke test's
`tplChooserOk` now drives the list, keyboard included; the CSP is
byte-for-byte v2.25.1's; the open list was photographed in headless Chrome
with fictional data.

What v2.26.0 changes. Two owner requests, 1 December 2026.

1. **The DD-254 template list in the create and copy dialogs is "racked and
   stacked".** `dashTplModel(prime,order)` builds rows: one group per prime
   contract (the typed one first, "matches this DD-254"); the prime's current
   DD-254 with a version tag; orders that FOLLOW the prime nested under it
   ("Task Order N — follows prime contract, uses this DD-254", resolving to
   the prime's current template via `ctLatestSource`); "Orders with their own
   DD-254" with each order's own version (from order records AND templates
   that carry an order number); superseded revisions not listed ("All we care
   about is what's current"); closed contracts, then "No contract number
   recorded" ("needs 2a" where `ctChainGap`). `dashTplChooser` is a button +
   filter box + `role=listbox` in the flow of the dialog (ids `<p>_tplbtn`,
   `_tplpop`, `_tplq`, `_tpllist`; `<p>_tpl` is the wrapper). The dialogs
   close on Escape and submit on Enter in any input, so the list stops both
   keys while it is open. `match(m,prime,order)` now takes what is typed; a
   typed follower order lands on its own line and the status line says so
   (`dashTplFollowNote`). The owner approved draft one only: the Contract
   Type list is still flat, and `ctPickerEntries` (picker above Item 13, card
   type-ahead) is untouched - drafts two and three were shown, not approved.
2. **A copy does not carry the original's task order or Item 18f.** Causes:
   the copy dialog pre-filled the order; `dashPartyApply` writes the order
   only when non-empty, so a cleared box left the old number on the form; 18f
   was kept on a copy on purpose (v2.15.0 exemption) and a template with a
   blank 18f never cleared it. Now `cp_order` starts empty; `dashDuplicate`
   clears `dist18f`/`dist18fOther` BEFORE any template is applied (a template
   naming an 18f addressee still supplies it), writes `iEffort` from the
   dialog even when empty, sets `iStandalone` from `dd254OrderStandalone`, and
   reconciles the supported-effort line (`supText`). Revisions and Finals
   (`dashSpawn`) keep both, asserted.

Open for the owner: whether to build draft two (Contract
Types by programme) and draft three (the same layout for the picker above Item
13 and the card type-ahead); and the v2.25.1 question about `ctDuplicatePairs`
treating an Original and its Revisions as duplicates.

Previous release: **v2.25.1 (Tool 2.177)**, build 7dc93921, published
2026-11-26 on the owner's go-ahead. `verify` passed on e52d5bc (branch
`fix/v2.25.1`), main fast-forwarded to it, SSH-signed tag v2.25.1 at e52d5bc;
the release workflow passed on its first run. Verified from a fresh download:
12/12 checksums; the provenance attestation (official 7dc93921..., demo
775e011a..., ref refs/tags/v2.25.1, attested commit e52d5bc); every attached
document is v2.25.1 / 2.177; the kit holds no bytecode and rebuilds the build
byte-identically; the downloaded build passes the native-browser smoke test.
Live demo published as dd254-interactive 90a4e56 (staged blob checked against
the release demo first) and served by Pages, byte-identical to the attested
demo asset.

Next: Phase 1 of the roadmap (field registry). Open for the owner: whether the
duplicate check (`ctDuplicatePairs`) should stop treating an Original and its
Revisions under one contract as duplicates (see the P0.2 entry below).

**v2.25.1 at packaging:** 1683 assertions, 0 failures (16 new in section 160;
17 restated, listed in RELEASE_ASSESSMENT_v2.25.1.md). check_scripts,
check_release_tools, check_documentation, check_manifest and verify_pdflib
pass; the rebuild kit splits and rebuilds byte-identically; both builds pass
the native-browser smoke test; the CSP is byte-for-byte v2.25.0's.

**Packaging log (2026-11-26, Claude).**
Owner decisions (§6 of the roadmap), asked 2026-11-26, all four as proposed:
(1) Item 7 keeps "one subcontractor per DD Form 254", "informational only" goes;
(2) Items 1a/1b on an imported DD-254 are recorded on the template as source
facts (`srcFcl`, `srcSfg`) and shown, never applied; (3) the unreachable
flow-down ceiling wiring is cut now, rebuilt on `primeSourceId` in Phase 4;
(4) the Advisory drawer (Phase 5) starts collapsed.

Code changes live in the gitignored working build `01_TOOL/dd254.htm` until
packaging; only tests and docs are committed per item. Section 160 of the suite
holds the new assertions, labelled by item.

- 2026-11-26 Claude - **P0.1 done.** `fix/flaky-portfolio-export` rebased onto
  main (HANDOFF conflict only, main's kept) and changed to flush the pending
  save (`await dashSaveNow()`) before exporting; the suite cut off after that
  test passed 20 runs in a row; merged as 248d717.
- 2026-11-26 Claude - **P0.2 done.** `rcv254Parse` reads Item 2a into
  `data.primeContract` (and `taskOrder`/`orderType` from "PRIME | Task Order
  N"), and 1a/1b into `srcFcl`/`srcSfg` (`rcv254Level`, `tplSrcLevels`), shown
  in the import preview, the repository row and the revision review dialog. A
  typed (Original/Revision) template with no prime shows "Contract number
  missing — revision chain cannot include this" on its row (`ctChainGap`).
  Two assertions restated in section 94 (prime was asserted empty; the
  import-from-page row check assumed the whole repository stayed on screen,
  which `ctRepoGo` narrowing to the now-known contract changes). Suite 1672/0.
  **For the owner:** `ctDuplicatePairs` treats any two templates under one
  prime/order as duplicates regardless of source type, so importing a
  government Revision for a contract that already has its Original asks
  "Possible duplicate templates - Save both?". That is v2.25.0 behaviour for
  hand-entered chains too; not changed here.
- 2026-11-26 Claude - **P0.3 done.** `flowIssuesLive` and its three callers
  (`run()`, the Preparer's Worksheet, the CO package) and the card's flow-down
  chip are removed; `dashFlowIssues` and its section 4 tests are unchanged;
  `dashParentIsIssuance` stays (revision-summary chain). Restated: the three
  section 4 "live:" tests, the Revision section's "a parent that is not an
  earlier issuance still gets the ceiling", the card-chip test, and section
  75's parent-title injection test (the probe now travels in the parent's Item
  3a date through the SAP-lineage error, the remaining path for parent text).
- 2026-11-26 Claude - **P0.4 done.** The meter's total is the length of the
  list counted (six), so a fully answered form shows 100%. P0.3 and P0.4 share
  one full-suite checkpoint: 1675/0. (P0.3's own full run had one failure, the
  injection test above, restated and checked on both builds before this run.)
- 2026-11-26 Claude - **P0.5 done** (1676/0): Item 12's header reads "(Q1
  required · Q2 optional)" with the required asterisk, the instruction says Q1
  must be marked and THROUGH must name the office, Q2 is labelled optional;
  validation was already right and is asserted unchanged. **P0.6 done**
  (1677/0): the no-op `onclick` on `#i3a_date` is gone; the date still reaches
  the export data.
- 2026-11-26 Claude - **P0.7 done** (1678/0, owner decision 1): Item 7's
  instruction and info line now say Item 7 is the one subcontractor this DD
  Form 254 is issued to; "informational only" and "does not replace" are gone
  from Item 7 (the Access Advisor's own "informational only" is a different
  statement and stays). **P0.8 done** (1679/0): `FN_FIELDS` labels i16a
  "16a — GCA name".
- 2026-11-26 Claude - **P0.9 done** (1681/0). Checked first, as the start
  prompt asked: `CLAUSES` is a constant local to `buildClausesPanel` (its only
  three references are inside it), and `coPackageModel` builds its own clause
  list (`clauses.push`) and its own flow-down list (`flow`). Removed:
  `buildClausesPanel`, `buildFlowDownPanel`, `buildTemplateLanguage` (the dead
  `#bpPanel` lookup) and their calls in `run()`, `resetTpl` and `ctSaveLang`;
  the two hidden `data-co-only` sections and `#bpButtons`. Kept: `TPL_DEFAULTS`,
  `getTplText`, `insertTpl` and the card helpers (used by the section composer,
  the template save and the suite). The CO package models (government and
  prime) were compared on v2.25.0 and on the working build from the same form
  state: identical. Seven assertions restated: the panel census, the clauses
  and flow-down panel tests (now on the CO package), the obsolete-mapping test
  (now on `coPackageModel`), section 67's three card tests, and section 68's
  section count (12 to 10).
- 2026-11-26 Claude - **P0.10 done** (1682/0): the demo banner says the demo
  keeps changes in the browser until its site data is cleared (`demo_seed.html`;
  the seed guards that make that true are asserted). **P0.11 done** (1683/0):
  N5 was real. A record deleted underneath the open form came back on the next
  autosave; `dashSaveNow` no longer writes a record that is not in the store.
  `dashDelete` with a save in flight was already safe and is asserted too.
  All eleven Phase 0 items pass; packaging next.

**Next work - Phase 0 / v2.25.1.** The November architecture review and the
roadmap to v3.0 are in
[02_DOCS/product_planning/REVIEW_AND_ROADMAP_2026-11.md](02_DOCS/product_planning/REVIEW_AND_ROADMAP_2026-11.md):
nine verified defects from an external critique plus five more (the most
urgent: a received DD-254 import never sets `primeContract`, so imported
government revisions never join v2.25.0's revision chain). Start a new session
with [START_PROMPT_v2.25.1.md](02_DOCS/product_planning/START_PROMPT_v2.25.1.md).
Four owner decisions (§6) are asked before code changes. Branch
`fix/flaky-portfolio-export` (0467a99) is item P0.1 and is not yet merged.

Latest published release: **v2.25.0 (Tool 2.176)**, build 873a0238. Signed tag
at 786b95c on `main`; 12/12 checksums, the provenance attestation (official
873a0238..., demo e4fa02e1..., ref refs/tags/v2.25.0, attested commit 786b95c),
a byte-identical kit rebuild with no bytecode and a PASS on the downloaded
build's native-browser smoke test, all verified from a fresh download. Live
demo published as dd254-interactive 4d9788c and served by Pages,
byte-identical to the attested demo asset. Verify and release both passed on
the first run.

What v2.25.0 (Tool 2.176), build 873a0238, changes: **the revision chain.**
Owner, 25 November 2026: each government DD-254 for a contract is its
own DD-254 template recording its source (Original / Revision N); "I should get
a flag ... for all the DD-254's that I issued under that template, and THEN
also the DD-254 that is inserted into the workflow, should be the DD-254
template that is highest in the revision chain." He chose: list them (he
creates the revisions), and our numbering with the government's beside it.
`tplChainKey` (prime + task order), `tplChainCmp` (government revision, then
source date), `tplChainOf`/`tplChainLatest`/`tplChainVersion` ("v2 · Government
Revision 1 · source ..."). Only templates with a recorded source type are
chained - untyped ones under one contract are not assumed to be revisions (two
existing tests caught that in the first draft). `ctLatestSource` now uses the
same order. `dashIntakeMatch` picks the strict latest of a chain instead of
reporting "several match". `tplChangeDiff` treats a superseded template as
changed, so the banner, Update and the spawn question all lead to the newest
revision. Dashboard: `tplRevNeeded` (newest record per line, not
Cancelled/Skipped, not exempt for this latest), `#dashRevNeeded` notice,
`tplRevChip`, `tplProvLine` ("Template: ... — v1 · Government Original ·
applied ..."), `tplRevOpen` (Revise / Open / Exempt), `tplRevExempt`
(`rec.revExempt`, audited, holds until the next revision). The snapshot records
`srcVer`. 1667 assertions (seven new, section 159); five gates and both
smokes pass; the dashboard notice and Review list were photographed in
headless Chrome. One packaging attempt built from an unstamped working copy
when a blocked step did not stop the command; it was stopped before any commit
and redone with a stamp check.

**v2.24.0 (Tool 2.175), build 86d96d2f, IS published**: signed tag
at f1f2c8a on `main`; 12/12 checksums, the provenance attestation (official
86d96d2f..., demo 58107ace..., ref refs/tags/v2.24.0, attested commit f1f2c8a),
a byte-identical kit rebuild with no bytecode and a PASS on the downloaded
build's native-browser smoke test, all verified from a fresh download. Live
demo published as dd254-interactive 894f4cb and served by Pages,
byte-identical to the attested demo asset. v2.24.0: spawning an Original,
Revision or Final asks whether to build from the current template when the
parent's has changed (`tplChangeForWorkspace`, `dashSpawnTplPrompt`); 1660
assertions.

**v2.23.0 (Tool 2.174), build 5f487795, IS published**: signed tag
at 86b3f6c on `main`; 12/12 checksums, the provenance attestation (official
5f487795..., demo beaecd19..., ref refs/tags/v2.23.0, attested commit 86b3f6c),
a byte-identical kit rebuild with no bytecode and a PASS on the downloaded
build's native-browser smoke test, all verified from a fresh download. Live
demo published as dd254-interactive 386a8c8 and served by Pages,
byte-identical to the attested demo asset. The first release run failed on the
hosted runner's Chrome start-up flake; `gh run rerun --failed` passed.

What v2.23.0 (Tool 2.174), build 5f487795, changes. Owner, 25 November 2026:
"when a DD-254 workflow is opened, it checks the template repo, every time, to
see if there are any changes, and if there is there is a warning saying
'template changed - update to new template'." Applying a template now writes
`srcKind`/`srcId`/`srcFp`/`srcAt` into the existing `ctLangSrc` snapshot
(`ctLangSrcData` third argument). `tplChangeInfo()` runs from `buildPanel()`,
so on every open and every check: it re-fingerprints the template
(`tplFingerprint` over `tplCanon`, which drops empties, false, trailing spaces,
`langModeV`, `ioId`, `label`, `updatedAt`) and, on a difference, adds a warning
and shows `#tplChangedBanner` under the title with Update to new template
(`tplChangeUpdate` -> `dashApplyTpl`/`dashApplyB13` with `{confirmed:true}`)
and Keep this version (`srcAck`, audited). Never on final statuses; legacy
snapshots get a baseline on first open (`srcBaseline`); a removed template is
reported without an update button. 1654 assertions (nine new, section 157),
five gates, both smokes; banner photographed in headless Chrome. The flaky
portfolio-export test is being fixed in a separate session on its own branch
(it touches `dd254_regression.js` near line 2034; section 157 is near line
10500).

**v2.22.0 (Tool 2.173), build 23c69e31, IS published**: signed tag
at 78f3d3b on `main`; 12/12 checksums, the provenance attestation (official
23c69e31..., demo 3d6efb65..., ref refs/tags/v2.22.0, attested commit 78f3d3b),
a byte-identical kit rebuild with no bytecode and a PASS on the downloaded
build's native-browser smoke test, all verified from a fresh download. Live
demo published as dd254-interactive 7a4b683 and served by Pages,
byte-identical to the attested demo asset.

**Flaky test to fix:** the first v2.22.0 release run failed on "the portfolio
export handles the whole portfolio" (`rows.length===62`), which passed for the
same commit locally (twice) and in the verify run; `gh run rerun --failed`
passed. The assertion counts every draft in the store at that instant, so a
background autosave or recount landing mid-test changes the answer. Make it
count only the 60 seeded `P*` drafts (or wait for `DD254_AUTO_RECOUNT` and
clear `DASH.timer` first) rather than the whole store.

What v2.22.0 (Tool 2.173), build 23c69e31, changes. Three owner requests,
24 November 2026:

1. **Template library export (PDF / Word).** Manage › Share templates, or the
   📚 button in any template screen, opens `tplBookOpen`. One model
   (`tplBookModel`), two writers (`tplBookPdfBytes`, `tplBookDocxBytes`); every
   template laid out by Item with a heading per template and Item, PDF
   outline and Word Heading1-3. The .docx is zipped by the tool's own stored
   zip (`tplBookZip`, CRC-32) - no new third-party code, SBOM unchanged. The
   export is screened against the sensitive-terms list first (template names
   reported, never phrases); marking is CUI when an included template's form
   classification is CUI. A test fills every `TPL_IO.ct` column and requires
   each value in the export, so a new template field cannot be dropped silently.
2. **Contract closed**, ticked on a DD-254 template (`closed`, `closedOn`).
   `ctClosedFor` (a closed prime closes its orders); CLOSED in every picker;
   red line in the create, copy and spawn dialogs (`dashClosedPaint`); red
   banner `#a2aClosed` under Item 2a and a blocking finding cleared by setting
   it aside with the reason (the existing dismissal, which audits the reason).
   Never raised on Issued/Cancelled/Skipped. New `TPL_IO` columns
   `Contract Closed`, `Closed On`.
3. **Spawning an Original asks for the award's contract** (`dashSpawnPrompt`):
   Item 2a starts empty with a "Same as the solicitation" button, Block 2b is
   required, the name follows the contract when the solicitation's name was the
   tool's. Revisions and Finals unchanged. The suite's six Original spawns go
   through a `spawnOrig` helper that presses "Same as the solicitation" - what
   the tool did silently before.

1645 assertions (31 new: sections 154-156); one existing source-reading
assertion was kept intact by not repeating the `if(kind==='sl'){` line it
anchors on. Five gates, both smokes pass; the ISSM brief's stated size moved to
1.8 MB (the documentation gate checks it). PDF read back with pypdf; DOCX with
zipfile/XML in the suite, python-docx and a LibreOffice conversion by hand.

**v2.21.1 (Tool 2.172), build ea5c2787, IS published**: signed tag
at 9b22cc6 on `main`; 12/12 checksums, the provenance attestation (official
ea5c2787..., demo 2fe898a3..., ref refs/tags/v2.21.1, attested commit 9b22cc6),
a byte-identical kit rebuild with no bytecode and a PASS on the downloaded
build's native-browser smoke test, all verified from a fresh download. Live
demo published as dd254-interactive 53aab80 and served by Pages,
byte-identical to the attested demo asset. The first release run failed on the
hosted runner's known Chrome start-up flake ("timeout waiting for Chrome
DevTools port", after all 1614 assertions had passed); `gh run rerun --failed`
passed.

What v2.21.1 (Tool 2.172), build ea5c2787, changes. Owner, 18 November 2026:
Items 4 and 5 must always have an answer, because no template carries them.
They were issued blank: every DD-254 clears its radios on opening, and `run()`
read an unanswered Item 4/5 as No (`||'no'`), so the panel was clean while the
export ticked neither box in Block 4 or 5. Now `S.fo`/`S.fin` are `''` when
unanswered, `buildPanel()` raises "Item 4/5: Mark Yes or No" as blocking errors
and outlines `#foYN`/`#finYN`, the No radios are no longer pre-checked in the
markup, `completionTarget` maps Item 4 to radio `fo` (was `follow`, which does
not exist), and `dashDuplicate` clears Items 4/5 and their detail fields on a
copy (revisions untouched). Required rather than defaulted to No, so nobody's
answer is invented. 1614 assertions (seven new, section 153); the shared
`CLEAN` fixture now answers Items 4 and 5 - the seven old assertions that
failed did so only because it relied on the silent No. Five gates and both
smokes pass. Existing records: the recount changes counts, never status.

**v2.21.0 (Tool 2.171), build 7c7feadb, IS published**: signed tag
at 285b874 on `main`; 12/12 checksums, the provenance attestation (official
7c7feadb..., demo 826acfa9..., ref refs/tags/v2.21.0, attested commit 285b874),
a byte-identical kit rebuild with no bytecode and a PASS on the downloaded
build's native-browser smoke test, all verified from a fresh download. Live
demo published as dd254-interactive fa3f9b2 and served by Pages,
byte-identical to the attested demo asset.

What v2.21.0 changes. Two requests from the owner, 16 November 2026.

**The template is chosen where a DD-254 is made.** The create dialog and the
copy dialog both carry one control, `dashTplChooser`: **DD-254 template** or
**Contract Type**, each with a list of what is saved. The automatic match on
the contract number (`dashIntakeMatch`) is still made and is pre-selected; the
operator can pick another or none. On a copy whose language may come across, a
third choice, **Keep as copied**, is the default; a copy of a DD-254 built from
a contract's own template is still never offered it (v2.20.0). Choosing a
DD-254 template filed under a different contract is allowed and the dialog says
where it is filed. The status lines `np_match` / `cp_match` now report what is
SELECTED, not what matched.

**A copy is named for the contract it is given.** The copy dialog shows the
name (`cp_title`) and recomposes it as identifying fields change; "Copy of"
remains only when nothing changed or the original had a name of somebody's own
and nothing identifying was edited. The pencil (`dashRename`, `nameStage`) now
treats every name the tool writes as the tool's - a solicitation's suffix and
"Copy of" included - so changing the contract number there renames it too.

Two defects found by reading the paths being changed, both fixed: a Contract
Type applied at creation was set on the record AFTER it was stored and so never
saved (`dashNewDraft` now settles the template before the first `draftPut`);
and the pencil, which shows no solicitation row, wrote the solicitation number
out of `meta.identity` (`keepOr` keeps what the dialog did not ask about).

1607 assertions pass (eighteen new, section 152; the 1589 existing ones passed
unchanged before any new test was written), all five gates, both builds pass
the native-browser smoke test, which gained `tplChooserOk`. The dialogs were
photographed in headless Chrome and read. Limits: the copy dialog does not move
the security manager when a template is chosen; task orders with their own
DD-254 appear through their bound template, not under the order number.

**The reference-guide PDF is not on `main`.** It was moved to branch
`feature/reference-pdf` (local, not pushed) on 2026-11-16 and is being reworked
in a separate session; its brief is
`02_DOCS/product_planning/REFERENCE_PDF_BRIEF.md` on that branch. Version 1 was
rejected by the owner - see the branch's own HANDOFF entry.

**v2.20.1 (Tool 2.170), build 062dfcf9, IS published**: signed tag
at 41740c8 on `main`; 12/12 checksums, the provenance attestation (official
062dfcf9..., demo 43f29ecd..., ref refs/tags/v2.20.1, attested commit 41740c8),
a byte-identical kit rebuild with no bytecode and a PASS on the downloaded
build's native-browser smoke test, all verified from a fresh download. Live
demo published as dd254-interactive d0ead62 and served by Pages,
byte-identical to the attested demo asset.

**v2.20.0 (Tool 2.169), build 8f4c420b, IS published**: signed tag at f58767c
on `main`; 12/12 checksums, attestation (official 8f4c420b..., demo
35e6c743..., ref refs/tags/v2.20.0, commit f58767c), byte-identical kit
rebuild, no bytecode, downloaded build smoke PASS; live demo dd254-interactive
2aab8d7, served by Pages and byte-identical to the attested asset. Its verify
run took 15 minutes instead of 4 - the hosted runner was slow, not stuck.

What v2.20.1 changes, build 062dfcf9. **A solicitation is named for its
solicitation number.** `dashNameCompose` adds it to the tail when a contract
number leads the name - the same place an Original carries its subcontract
number - where before it was left out whenever a contract number was present.
`dashSolRetitle(rec)` brings existing ones into line on the recount every
update already triggers, and only when the stored title is EXACTLY what
`dashNameComposeLegacy` composes from the record's own identifiers: a title is
a name a person may change, so nothing is parsed or guessed. 1589 assertions
pass (six new), all five gates, both builds smoke-tested.

What v2.20.0 changes, build 8f4c420b. Two reports from the owner.

**A copy no longer carries another contract's Block 13.** The report: a
finished DD-254 is copied, Block 13 is not updated, the wrong contract's
language is issued. `dashCopyTplKind(rec)` says what the source was built from:
`'dd254'` when a DD-254 template is behind it by any of the three paths that
apply one (`selects.ctTplSel`, `ctSource` from the order repository, or the
carried snapshot's `srcLabel` with no `ctType` from the library's own apply),
`'type'` for a Contract Type, `''` for hand-typed. Only `'dd254'` changes:
`dashCopyResetBlocks` clears Blocks 10 to 16 and the template link, the dialog
starts with the contract fields EMPTY and refuses to copy until one is named
(a **Same contract** button reaffirms the original's in one press), and
`dashDuplicate` rebuilds from the template `dashIntakeMatch` finds for the
named contract - reset, identifiers, template, then `dashPartyApply`, the same
order creating a DD-254 follows. A copy built from a Contract Type or from no
template is carried whole exactly as before, which is why no existing copy
assertion needed restating.

Deliberately not taken: keeping the blocks when the contract number is
unchanged. It preserves hand edits, which is the failure with a narrower
trigger. Rebuilding applies the WHOLE template, so the new contract's Item 18
comes with it; where nothing is applied Item 18 stays as copied.

Also in the copy dialog: a stored `YYYYMMDD` date showed blank in a date field
(`dashDateForInput`, applied in `dashPartyRow`, so create and rename are fixed
too), and the overlay could not scroll.

**Standard language that has been edited is still standard language.**
`slAppliedIn` compared Item 13 with the library character for character, so an
edited paragraph read as missing - the mandatory finding fired, and
`slAutoApply`, which asks the same question, wrote a second copy. Presence is
still the only source of truth, with no bookkeeping: `slSurvivesIn` counts an
entry while at least `SL_EDIT_KEEP` (0.5) of its three-word runs are still in
Item 13. Deleting it is still deleting it.

1583 assertions pass (fifteen new, none restated), all five gates pass, both
builds pass the native-browser smoke test.

Latest published release: **v2.19.0 (Tool 2.168)**, build b206a6d2. Signed tag
at 03743df on `main`; 12/12 checksums, the provenance attestation (official
b206a6d2..., demo 71279f7e..., ref refs/tags/v2.19.0, attested commit 03743df),
a byte-identical kit rebuild with no bytecode and a PASS on the downloaded
build's native-browser smoke test, all verified from a fresh download. Live
demo published as dd254-interactive 5674c71 and served by Pages,
byte-identical to the attested demo asset.

What v2.19.0 contains, build b206a6d2. One approved change to the embedded
form and three reports from the same message.

**ITEMS 14/15: THE EMBEDDED DD FORM 254 IS NO LONGER BYTE-IDENTICAL TO THE
GOVERNMENT DOWNLOAD.** It carries one addition and nothing else: an
`activity="ready" ref="$form"` event on each of `fourteen_No` and `fifteen_No`,
running the rule the form's own `change` script already runs
(`fourteen_identify.presence = "hidden"`). That change event only fires when a
person clicks the radio in Adobe, so a form filled from saved data left the
explanation box open and empty. Nothing in the datasets packet can set
presence. The owner approved it after confirming in Adobe that the form's own
"Please read Instructions" alert appears on an export - itself a `$form` ready
script, which is the evidence that ready events fire on a data-filled open.
Written up in THIRD_PARTY_NOTICES.md and the release assessment; asserted by
section 148, which inflates the template out of the build and checks both
additions, every XFA packet, and that no other ready event appeared. The patch
script is in the session scratchpad; it works through the page's own pdf-lib so
the xref is rebuilt by the same writer the export uses.

**The caveat engine's Apply button** was the panel's default grey whether there
was work to do or none. `cavPending(out)` counts what is outstanding against
the form as it is now: grey only when nothing is offered, blue while something
is outstanding, blue with a tick when the form already matches the answers. No
state is stored, so unticking a box by hand corrects it.

**Guidance is placed where its box reads.** `i13BoxOffset(text,key)` finds the
spot between the head region (supported-effort line, revision summary) and the
tail (standing sentence, classified mailing address), after every earlier Item
10/11 box's clause and before every later one. `ctAutoLangKey`, `ctForceLang`
and `cavEngineApply` all place through it.

**A solicitation whose bids-due date has passed cannot be issued.** An ordinary
finding, so it holds the record at Draft and can be set aside with a reason. It
asks `window.DD254_STATUS` first - new, set by `dashOpen` and
`dashRecountDrafts`, cleared by `resetFormFields` - and says nothing on a
record that is Issued, Skipped or Cancelled. Without that the demonstration
portfolio's Skipped solicitation, closed 215 days ago, would have carried a
permanent error and the seeded counts would have drifted from the recount.

1568 assertions pass (eight new), all five gates pass, both builds pass the
native-browser smoke test including its export assertions.


## From Current State (written at v2.18.0; the Items 14/15 fix came later, see the release notes above)

Latest published release: **v2.18.0 (Tool 2.167)**, build 78bd3892. Signed tag
at a76cd85 on `main`; 12/12 checksums, the provenance attestation (official
78bd3892..., demo 8f893118..., ref refs/tags/v2.18.0, attested commit a76cd85),
a byte-identical kit rebuild with no bytecode and a PASS on the downloaded
build's native-browser smoke test, all verified from a fresh download. Live
demo published as dd254-interactive 71f465f and served by Pages,
byte-identical to the attested demo asset.

The release workflow failed once on this tag and was re-run: the hosted
runner's Chrome never opened its DevTools port ("chrome said nothing") after
all 1560 assertions had passed in the same job. It is the runner, not the
build - `verify` had run the same smoke step on the same commit fifteen
minutes earlier - and `gh run rerun <id> --failed` cleared it. Worth knowing
before anyone treats that failure as a defect.

**Still open, awaiting the owner:** Items 14/15 on the dynamic PDF leave their
explanation box open when marked No. Diagnosed in v2.17.0's release assessment -
the DD Form 254's own XFA template hides that field on an `activity="change"`
event, which a form filled from saved data never fires. The owner asked to be
told more before anything is touched; they have been, including the free test
(if an exported form shows the form's own "Please read Instructions" alert in
Adobe, then `$form`-ready scripts do fire and the fix will work).

**Items 14/15 on the dynamic PDF - diagnosed, not fixed.** Marked No, the
explanation box stays open and empty. The DD Form 254's OWN XFA template hides
it, on each No radio:

    if (this.rawValue == "1") { ... fourteen_identify.presence = "hidden"; }

and that is an `activity="change"` event - it fires when somebody clicks the
radio in Adobe. A form filled from saved data never fires it, and nothing on
the datasets side can set presence. The fix is a start-up event on those two
fields inside the embedded template, i.e. editing the embedded government form,
and it cannot be verified without Adobe on a real export. Both are the owner's
call; the evidence is in RELEASE_ASSESSMENT_v2.17.0.md. The XFA is at
01_TOOL/rebuild_kit/parts/03_dd254_xfa.b64 - base64 of a PDF whose XFA template
is in its Flate streams.


## From Current State

Two notes for whoever edits the tests or the smoke harness next. The smoke
test's page code is delivered inside a template literal, so an escape written
there is consumed before the page sees it - build a newline in the page
(`String.fromCharCode(10)`) instead. And in the regression suite, a string
inside an `E("...")` call needs the escape doubled.

Note for writing tests here: a section that empties the draft store should
cancel the pending autosave first (`clearTimeout(DASH.timer)`), and `E()`
strings that set Item 13 need `\n` so the escape survives into the inner JS
string literal.


## From Log

2026-11-09 Maintainer - Size cap. Moved the release-by-release detail for
v2.17.0 and earlier, the description of v2.18.0, the old Current State and
every log entry through 2026-10-24 verbatim to HANDOFF-archive.md. What
stays is the latest release, the open item, the standing notes, Next and
Open Questions, none of it reworded. Next and Open Questions were carried
over as they stood and were not re-validated.

Older entries: HANDOFF-archive.md.

## Initial template-storage draft checkpoint — 2026-10-02

2026-10-02 Maintainer — Prepared the requested template-storage draft in the
current layout. Program/search, entry position, child creation and duplicate
feedback were browser-verified. Source-strip choice pending; application unchanged.

## Architecture review checkpoint — 2026-10-02

2026-10-02 Maintainer — Reviewed future architecture at the owner's request.
Recommend a modular application core, record-level indexed storage, explicit
contract/source/workflow entities and an optional shared API/database edition.
Recommendation only; no architecture migration or application change authorized.

## Handoff before completed v2.3.0 — 2026-10-02

# HANDOFF — dd254-interactive-source

Last updated: 2026-10-02T07:08-05:00 by Maintainer

## Current State

Owner approved the prime/order/source draft for implementation on 2 October.
v2.3.0 (Tool 2.145) is in progress. Orders are separate identities under a prime;
each links to one shared immutable received-source version. The current editable
rows sit inside collapsible prime groups, with source review and order paging.
Orders may be listed before an outgoing workflow exists, as in the approved draft.
Focused checks pass for source reuse, duplicate order prevention, saved history,
workflow creation/reopen, read-only storage, paging and large duplicate scans.
The full regression suite is running. Demo, documentation and release gates
remain to complete. Previous versioned builds and production are preserved.

Owner approved implementation of the four scoped changes on 1 October 2026.
**v2.2.0 (Tool 2.144)** is built and verified locally; it is not published.
The existing dashboard/template rows are preserved, with the approved compact
prime/order/grouping toolbar and inline duplicate warning/comparison.

- Performance-location and subcontractor FSOs plus requestor on To; facility
  FSOs, CSOs, selected security/program managers, additional FSOs and checked
  Item 18f addresses on CC. Manager selections travel with draft snapshots.
- Item 18 saves current language as a named template without leaving the form.
  Source dates are converted from form YYYYMMDD to repository YYYY-MM-DD.
- Whole-template application clears represented blank fields, false checks and
  empty radios, including old Item 18f contacts. Absent legacy sections remain.
- Contract/order search, optional grouping and duplicate-only filtering use
  the existing rows. Matching ignores names/IDs, compares applied language too,
  and distinguishes shared wording and same-source conflicts. No automatic
  merge/deletion; reviewed copies remain reviewed through reorder.

1217 regression assertions pass. Official and demo pass native browser
checks, including the new controls and date conversion. Script syntax, demo
parity, documentation labels, manifest, byte-identical rebuild and pdf-lib
provenance gates pass. Manual updated and changed pages visually checked.
Official SHA-256: `71dba9b7c0bcac3ef3d4bd545ce22f540a0d753f99165be9f454f8976fe9f5cc`.

The prior uncommitted v2.1.2 (Tool 2.143) candidate and its versioned demo remain
preserved. v2.2.0 includes those attachment/document-marking fixes. Earlier
published files and the live demo repository were not edited.

Latest published release remains **v2.1.1 (Tool 2.142)**, signed tag at 0db06bc
on main; live demo commit 189bdbd. Publication, when requested, follows SETUP.md:
exact-commit public verify, signed tag, release asset/checksum/attestation checks,
then byte-exact demo replacement and served-hash verification.

Do not name development assistants or tools in this public repository's prose,
commits, tags or release notes. Sign this file Maintainer. Commit/tag signing
uses the owner's Windows OpenSSH agent; a stopped agent hangs on a hidden
passphrase prompt. Never type a passphrase.

## Next

1. Validate the received-DD 254 import against a sanitized, Acrobat-saved DD
   Form 254 from the owner when one is available.
2. v1.16 closed as planned (owner, 2026-09-15): 3.1 shipped in v1.16.0; 3.3
   (signer readiness, non-XFA investigation) dropped; 3.4 (NCCS view) out of scope;
   3.5 (generated rule catalog, authority baseline date) skipped. Do not build them
   without a new owner decision. v2.0 (owner, 2026-09-15): selected 4.1, 4.3, 4.4;
   then skipped 4.1 (headless Chrome on file:// reports persisted=false and refuses
   persist()). 4.3 is v2.0.0. **Next: 4.4 approval package** — Section 508 ACR from
   an actual audit, CycloneDX SBOM, two-page ISSM brief. 4.2 encrypted backup and
   4.5 hosting were not selected.
3. 3.2 CMMC prompts wait for source text: missing_source requests filed as
   guidance_watch in ../workflow_requests.py (Librarian): 9868ef03f16a6bc5f0aed7d7
   DFARS 252.204-7021, 4788a4859333a8dc85cc9962 DFARS 252.204-7025,
   0a720c5dc61ea11c75f3071d 32 CFR Part 170. URLs verified (acquisition.gov pages
   by title; Part 170 hierarchy from the eCFR structure API). CMMC rollout phase
   still needs Guidance Watch review. Build only after an approved library release.

## Open Questions

- Should the post-upgrade recount also run immediately after a mid-session
  backup restore? Currently it waits for the next load (documented limit).
- Should an imported template also carry the received form's prime contract
  number (template field `primeContract`)? Left empty under "solely template language".


## Log

2026-10-02 Maintainer — Implemented the approved order/source model in the
v2.3.0 candidate. Nineteen focused behavioral checks pass; the full suite and
release documentation are in progress. No publication or production change.

2026-10-02 Maintainer — Prepared the prime/order/source design draft within
the current repository layout. Browser checks cover source selection,
example workflow language, duplicate-order prevention, paging and narrow
layout. v2.2.0 and production remain unchanged.

2026-10-02 Maintainer — Scoped prime/order/source relationships: the current
standalone flag incorrectly doubles as order identity during template capture.
Proposed explicit source links and revision history; linked orders are not
duplicate templates. v2.2.0 build and production remain unchanged.

2026-10-01 Maintainer — Built the owner-approved v2.2.0 recipient and template
workflow changes within the existing design. All local release gates pass;
publication and the production demo are unchanged. Prior state moved verbatim
to HANDOFF-archive.md.


## Release detail (Current State, v2.0.2 and earlier)

v2.0.2 — owner requests 2026-09-18. SCG entries take an optional `contracts` array
of DD-254 Template Language `ioId`s (`scgLinkHtml`, `scgLink`, `scgUnlink`);
`scgRenderPanel` lists guides linked to the open draft's contract first, marked
(`scgDraftContracts`: applied template label or Item 2a vs template primeContract,
normalised). Citing unchanged. Setting `reasonsOptional` (localStorage
`dd254_reasons_optional`, default Required): when Optional, `dismissAdd`,
`dashHoldPrompt`, `dashCancelPrompt` accept blank and store `REASON_NONE`; audit
detail adds "(reasons optional in Settings)"; switching logs `setting-changed`. NISS
initials stay required (owner did not select them). Regression section 105.

v2.0.1 — Item 3 on spawned issuances (owner report). Both exports now print 3a's
date for 3a/3b/3c (previously only when 3a was marked, so Revision/Final PDFs had an
empty 3a). `run()` on 3b/3c: 3a required and must equal `DD254_PARENT.origin.date`
(digits); 3b revision number required, `/^[1-9]\d*$/`. `dashIssuanceOrigin(rec)`
walks stored parents to the Original/Solicitation; attached in `dashOpen` and
`dashRecountDrafts`. `dashSpawn`: rev/final copy 3a from `dashIssuanceStartIn`; rev
number = max(highest non-cancelled rev number in the same issuance, branch depth)+1;
orig clears 3a. Owner decisions: blocking error (not a locked field), numbering per
issuance, highest+1, clear 3a on award Original. Regression section 104.

v2.0.0 — roadmap 4.3. `fullRestore` only reads the file; `fullRestoreData(data)`
keeps the count/sha256 gate, then plans every library with `tplPackPlan` and shows
`tplPackPreview({mode:'restore'})` (resolves `{picked}` or `{replaceAll}`; pack mode
still resolves an array). Merge applies `tplPackApply` to ticked libraries: nothing
removed. Replace-all: confirm, then `fullBackup()` must return true, then per-list
undo copy. Audit `full-restore` detail starts `merge:` or `replace-all:`. Fixed a
shipped bug: `tplPackApply` stored its undo copy as a bare array while `tplIoUndo`
reads `{ts,data}`, so Undo after a colleague import emptied the library;
`tplIoUndo` now also accepts a bare array and refuses unreadable copies. Fixed
`PACK_LABEL.scg` missing ("undefined"). Regression section is **103** (a section
titled "102. Notes and backup snapshot custody" already exists — section numbers
are not unique by position, so splice by title). Four `String(fullRestore)`
assertions also read `fullRestoreData`.

Verification on the v2.0.0 build: regression 1147 PASS / 0 FAIL; all SETUP step-6
checks and both browser smokes pass; restore dialog screenshotted in headless
Chrome. Negative control on v1.16.0: 6 new tests throw (no `fullRestoreData`), both
Undo tests and the pack-label test fail; earlier tests pass (portfolio export timing
test failed once, passed on rerun; manual-source test needs ../02_DOCS).

v1.16.0 — roadmap 3.1, first v1.16 release. `exportCOPrep` split into
`coPackageModel(audience)` + `coPackageHtml` + `coPackagePdfBytes`/`coPackagePdf`;
menu opens `coPackageExport` (auto from 2b/7a via `coPackageAudienceAuto`, four
choices view/PDF x gov/prime). Line audience follows the actor its own text names;
no action wording changed. Gov-only: GCA biennial review (DoDM 5220.32 V1 6.3.g),
SOLICITATION, clause applicability review. Prime-only: SUBCONTRACT lines, SAP
subcontract signature, SAP/IR&D subcontract notices, flow-down ceiling and section,
17e, 18b warning, 7a/7b summary row. PDF: marking top/bottom, identity line, release,
generated date, page n of N on every page; audit `co-package-exported`. Two existing
tests re-pointed deliberately (5205.07 gate scan now includes package functions and
accepts `sapSub`; stylesheet test reads `coPackageHtml`).

v1.15.7 (published 922ab81): biennial review attribution — manual 3.14 cites DD 254
Instructions Item 3b(3) for the revision clock; GCA's own review is DoDM 5220.32 V1
§6.3.g (DoDI 5220.22 cancelled into DoDI 5220.31); CO package cites it.

v1.15.x summary: v1.15.6 Final-due prompt (`popEnd`, card-only) and demo portfolio
(seed writes `COUNTS`, never recounts; `draftPatch` render backfills); v1.15.5 SAP-only
countersignature, SAP lineage error, dialogs fit window, selectable summary baseline;
v1.15.4 revision summary and flow-down fix; v1.15.3 sensitive terms; v1.15.2 SCG
library; v1.15.1 received DD 254 → template; v1.15.0 card numbers, search, NISS.

Verification on the v1.16.0 build: regression 1138 PASS / 0 FAIL; all SETUP step-6
checks pass; live browser smoke passes for official and demo (demo three runs);
both PDFs read back with pypdf and rasterised with pdftoppm for inspection. Negative
control against v1.15.7: all earlier tests pass (the manual-source test cannot find
../02_DOCS from a scratch directory, an environment limit); all 6 new tests fail.

Product boundaries: not an NCCS/PIEE tie-in (owner, 2026-09-14). v1.14.0 scope
rule stands: keep only what is needed to prepare or issue a DD Form 254.


## Log entries (2026-09-15 and earlier)
2026-09-15 21:00 Maintainer — Built and verified v2.0.1 from the owner's Item 3 report.
Read the DD 254 Instructions (Items 3a, 3b, 3c) first: the stored draft already kept
3a, but the exports dropped it on Revisions and Finals and nothing enforced it or the
revision number. Asked four design questions; the owner chose a blocking error over a
locked field. Compared 3a against the issuance's Original rather than the direct
parent so an edited intermediate Revision cannot become the rule.
2026-09-15 19:30 Maintainer — Published v2.0.0 per SETUP.md: verify passed on 27a35e0,
main fast-forwarded, signed tag pushed (tags must be annotated: `git tag -m`), release
workflow passed, release and served demo verified. Branch `release/v2.0.0` left.
Trimmed log entries from 2026-09-14 and earlier (in git history).
2026-09-15 19:00 Maintainer — Built and verified v2.0.0 (4.3 merge on restore). Reused
the colleague-import planner rather than a second merge rule, kept replace-all behind
a completed backup, and took the major version because restore's effect on existing
data changed. The new Undo test exposed a shipped bug (Undo after a colleague import
emptied the library); fixed in the same release. The Custodian corrected the
library's mislabelled "DD 254 January 2026.pdf" by a `historical` metadata decision
(effective 1999-12) in release dd254-dec1999-lifecycle-fix-20260915; its title and
filename still await an owner decision in the Archivist handoff.
2026-09-15 18:00 Maintainer — Owner skipped roadmap 3.5 after seeing the rule survey
(31 alerts carry authorities; ~59 error/warning sites and 5 helper sources mostly do
not). Library mislabel handed to the Custodian through a background agent.
2026-09-15 17:30 Maintainer — Owner dropped roadmap 3.3 before any code. Findings kept
for the record only: the April 2018 form is XFA-only with Reader Extensions (UR3);
the tool's export removes UR3 on rewrite; the library's "DD 254 January 2026.pdf"
(FOCI, active) is byte-for-byte the size of the expired December 1999 edition and
titled December 1999 — a Custodian labelling question, not a tool change.
2026-09-15 17:00 Maintainer — Published v1.16.0 per SETUP.md: verify passed on 664cf3d,
tag pushed, release workflow passed, release and served demo verified.
2026-09-15 16:30 Maintainer — Built and verified v1.16.0 (3.1). Filed three verified
missing_source requests for CMMC text (acquisition.gov pages by title; Part 170 via
the eCFR structure API, since eCFR pages bot-block fetches). Split the CO package
by the actor each line names rather than rewording anything; kept one model for the
view and the PDF so they cannot drift.
2026-09-15 14:00 Maintainer — Published v1.15.7 per SETUP.md: verify passed on 922ab81,
tag pushed, release workflow passed, release and served demo verified.
2026-09-15 13:30 Maintainer — Built v1.15.7 on the owner's clarification that the GCA
biennial review (DoD policy) and the Item 3b(3) review of revisions (DD 254
instructions, binding industry with the NISPOM) are different obligations. Cited the
current DoD source found in the library rather than the cancelled instruction.
2026-09-15 12:30 Maintainer — Published v1.15.6 per SETUP.md. First verify run
(30e11a9) failed the demo smoke test; fixed in 39bacf2 (seed writes counts; render
backfills use draftPatch), verify passed, main fast-forwarded, tag pushed, release
workflow passed, release and served demo verified. Branch `release/v1.15.6` left.
2026-09-15 10:30 Maintainer — Built and verified v1.15.6. Read 117.13(d)(5),
117.15(j) and 117.17(c) before designing and put the corrected premise to the owner.
Kept the end date off the form so no path can print it or turn an option-year
extension into a revision. First verify run failed on the demo: the
seed's recount reset the form under the smoke test; seed now writes counts and a
test recounts them. Fixed a seed string broken by shell newline expansion and test helpers that
raced a pending autosave.
2026-09-15 01:30 Maintainer — Published v1.15.5 per SETUP.md: verify passed on
f29e9bc, main fast-forwarded, tag pushed, release workflow passed, release and
served demo verified independently. Branch `release/v1.15.5` left in place.
2026-09-15 01:00 Maintainer — Built and verified v1.15.5. Reproduced the badge on a
prime-contract Revision in jsdom, read DoDM 5205.07 10.1.d and the DD 254
instructions, and asked the owner before changing it. Owner testing mid-release
found the stuck language-review dialog (fixed in CSS for every modal) and asked for a
selectable summary baseline; confirmed in real Chrome that typed and inserted Item 13
changes were already detected, so the report was a baseline expectation, not a
detection bug.

## Log archived 2026-10-01

2026-09-18 21:00 Maintainer — Published v2.0.3 per SETUP.md: verify passed on 4f27459,
main fast-forwarded, signed tag pushed, release workflow passed, release, assets and
served demo verified and scanned clean; v1.11.0/v1.12.0 release titles and notes edited.
2026-09-18 20:30 Maintainer — Built and verified v2.0.3 (product name only). Owner chose
to scrub current files and editable release notes, neutral handoff wording, and to
leave history and attested builds untouched.
2026-09-18 19:00 Maintainer — Published v2.0.2 per SETUP.md: verify passed on 50780a3,
main fast-forwarded, signed tag pushed, release workflow passed, release and served
demo verified. Branches `release/v2.0.1` and `release/v2.0.2` left.
2026-09-18 18:30 Maintainer — Published v2.0.1 per SETUP.md once the owner started the
SSH agent: tag pushed, release workflow passed, release and served demo verified.
2026-09-18 17:30 Maintainer — Built and verified v2.0.2 (SCG-contract links; optional
reasons). Asked the owner which contract list, what a link does, which prompts and
what to log; chose the DD-254 Template Language entries, surfacing without auto-cite,
set-aside/Blocked/Cancel, and "No reason given" in the audit log with the setting
change logged. v2.0.1 release blocked on tag signing (ssh-agent stopped).


## State before v2.2.0 implementation - 1 October 2026

# HANDOFF — dd254-interactive-source

Last updated: 2026-10-01T18:25-05:00 by Maintainer

## Current State

Scope review 2026-10-01: recipient CC/manager selection, in-form saving, exact blank-field replacement, and contract/order grouping with duplicate detection are proposed. No product edits; existing v2.1.2 candidate preserved. Owner correction: performance-location FSOs go on To. Owner rejected redesigned repository layouts. Revised draft preserves the actual dashboard/editor rows and buttons, adding one contract/order/grouping filter row and inline duplicate flags/comparison; original order stays the default. Implementation awaits review.

Canonical source for the DD-254 Interactive tool (single-file HTML). Latest
published release: **v2.1.1 (Tool 2.142)**, signed tag at 0db06bc on `main`; assets,
checksums and both HTML attestations verified from a fresh download (official
658a7cd3…, demo ed845d8c…, attestation ref refs/tags/v2.1.1); live demo published
as dd254-interactive 189bdbd. The fact-sheet label check added in v2.1.0 held:
this release's sheet named v2.1.1/2.142 on the published asset, unprompted.
Release titles and notes of v1.11.0 and v1.12.0 were rewritten without the codename.

v2.1.1 — owner report 2026-09-23: the v2.1.0 link reached Item 17 only inside
`applyFacTplFromSearch`, so a draft that was opened, typed by hand or spawned as
a Revision or Final never passed through it and Item 17 stayed blank — the case
the feature was asked for. Item 17 is now also read back from the CAGE in Item 6b
(`facCertSync`, from `dashOpen` and a `change` listener wired once at load), with
an exact CAGE match rather than the filter's prefix match.

Filling only the empty Item 17 fields was built first and rejected on the
evidence: a preparer who had typed another name into 17a was handed the facility
official's title and telephone number beside it, which is two people in one
certification block. `certFillBlank17` acts only when every Item 17 field is
empty. The explicit apply path is unchanged and still replaces Item 17 outright.
1186 regression assertions pass (seven new); both builds pass native Chrome. The
whole-file `Block 17` check caught the wording in a new source comment — the
form's term is Item, and that rule applies to comments too.

v2.1.0 — owner request 2026-09-22: a Facility template can name the certifying
official who signs Item 17 for it; applying that facility fills 17a, 17b, 17c,
17e, 17f and 17g alongside Item 6, and a facility with no official linked leaves
Item 17 untouched. Stored as `certLabel`/`certSnap`, the shape the 6c CSO link
already used, so no storage format change. Published: signed tag v2.1.0 at
227acbd on `main`; assets, checksums and both HTML attestations verified from a
fresh download (official 9b71313a…, demo b83e7c3f…, attestation ref
refs/tags/v2.1.0). 1179 regression assertions pass (six new), both builds pass
native Chrome (new `facCertLinkOk`). Negative controls run against v2.0.3: no
dropdown, no column, Item 17 left empty.

Two things this release had to work around. The owner pushed 830268f to `main`
(codename removed from archived builds) while the release branch was open, so
the branch was rebased onto it and `verify` re-run on the rebased commit before
the fast-forward — a pushed branch is not a private one. And the security fact
sheet shipped labelled v2.0.3/2.140: no check read that line, which is how
v1.13.0 shipped one labelled v1.12.0. The asset was replaced and SHA256SUMS.txt
regenerated (attested HTML untouched), and `check_documentation.py` now derives
RELEASE_VERSION and TOOL_VERSION from the build and fails if the sheet does not
name both — confirmed by restoring the stale label.

The manual also stopped claiming the Item 17 dropdown fills “all seven fields”:
17d AAC is not held in a Certifier template, so it fills six.

v2.0.3 — owner request 2026-09-18: the product carries only its own name. Release
label, title, header and review-package release line read "DD254 Interactive vX";
docs, release assessments, `check_manifest.py`, `browser_smoke.js` and the suite
use it. This file is signed "Maintainer". Do not name development tools or
assistants in this public repository, its commits, tags or release notes. The
stored draft key `astra` (v1.11-v1.13 legacy material) is data and stays. Archived
builds, their release assets and git history were left unchanged (owner choice). Commit and tag signing
use the Windows OpenSSH agent: if it is stopped, `git commit`/`git tag` hang on a
hidden passphrase prompt (2026-09-18) — the owner starts it; never type a passphrase.

Detail for v2.0.2 and earlier releases, and log entries from 2026-09-15 and before,
moved verbatim to HANDOFF-archive.md on 2026-09-19 to keep this file under 100 lines.

## Next

1. Validate the received-DD 254 import against a sanitized, Acrobat-saved DD
   Form 254 from the owner when one is available.
2. v1.16 closed as planned (owner, 2026-09-15): 3.1 shipped in v1.16.0; 3.3
   (signer readiness, non-XFA investigation) dropped; 3.4 (NCCS view) out of scope;
   3.5 (generated rule catalog, authority baseline date) skipped. Do not build them
   without a new owner decision. v2.0 (owner, 2026-09-15): selected 4.1, 4.3, 4.4;
   then skipped 4.1 (headless Chrome on file:// reports persisted=false and refuses
   persist()). 4.3 is v2.0.0. **Next: 4.4 approval package** — Section 508 ACR from
   an actual audit, CycloneDX SBOM, two-page ISSM brief. 4.2 encrypted backup and
   4.5 hosting were not selected.
3. 3.2 CMMC prompts wait for source text: missing_source requests filed as
   guidance_watch in ../workflow_requests.py (Librarian): 9868ef03f16a6bc5f0aed7d7
   DFARS 252.204-7021, 4788a4859333a8dc85cc9962 DFARS 252.204-7025,
   0a720c5dc61ea11c75f3071d 32 CFR Part 170. URLs verified (acquisition.gov pages
   by title; Part 170 hierarchy from the eCFR structure API). CMMC rollout phase
   still needs Guidance Watch review. Build only after an approved library release.

## Open Questions

- Should the post-upgrade recount also run immediately after a mid-session
  backup restore? Currently it waits for the next load (documented limit).
- Should an imported template also carry the received form's prime contract
  number (template field `primeContract`)? Left empty under "solely template language".

## Log
2026-10-01 Maintainer — Replaced both redesign concepts at owner request with a draft derived from the current demo markup/styles. Filtering, optional grouping and inline duplicate comparison verified; no product edits.
2026-10-01 Maintainer — Presented interactive sample designs for repository grouping, searching, duplicate comparison and save-time warnings. Scope correction: performance-location FSOs on To; facility FSOs and assigned managers on CC. Implementation awaits review.
2026-10-01 Maintainer — Synthetic checks on v2.1.1/v2.1.2 confirmed stale blank fields, FSO on To/manager omitted, contract/order search and capture gaps, and differently named copies added by pack import. Earlier log moved to archive.

2026-10-02 Maintainer — Restricted draft Add template to prime contracts.
Verified newest-first prime creation and editable order templates spawned under
their matching Block 2A prime. Draft only; application remains unchanged.

2026-10-02 Maintainer — Revised the draft with explicit prime/own DD254 choices.
Verified both creation modes, source selection and preserved own-template edits.
Task-order-specific templates retain the prime editor layout; no application edit.

2026-10-02 Maintainer — Completed the approved v2.3.0 prime/order/source build
within the existing layout. All local release checks pass. Manual and build
facts match; previous candidates and production remain preserved. Earlier
handoff state moved verbatim to HANDOFF-archive.md.

## Superseded working state - 2 October 2026

## Current State

Owner approved draft option 1 for implementation in the existing tool layout.
v2.4.0 (Tool 2.146) is being built locally: prime-only Add template, full editable
order templates beneath matching Block 2A primes, explicit prime/own coverage,
program filtering, continuous scrolling and newest-first prime creation.
Duplicate scans now use prime/order identity only. Verification is in progress.

Owner approved the existing-layout prime/order/source draft on 2 October 2026.
**v2.3.0 (Tool 2.145)** is built and verified locally; it is not published.
Prime groups retain the existing editable template rows. Each Task Order, BPA
or Delivery Order is a separate identity under its prime and may be listed
before an outgoing DD254 workflow exists.

- Each order explicitly selects a received prime source, an order-specific
  source, or needs review. Many orders share one immutable source version.
- Changed, removed or newer sources prompt review before a new workflow starts.
  Existing workflows retain saved source language, attachment requirements,
  manager and marking. Whole-template insertion retains linked order identity.
- Start DD254 creates an Original; Open DD254 reopens the existing linked draft.
  Received source choice and the outgoing order-specific checkbox are separate.
- Search, source filters, collapsible prime groups and paging support large
  libraries. Duplicate prime/number identities are refused; duplicate source
  comparisons use representative links and keep every matching copy flagged.
- Legacy order-specific metadata migrates idempotently. Full Backup, packs and
  language JSON preserve order records and immutable versions. Order import
  defaults off in shared packs; CSV continues to export source rows only.

The prior v2.2.0 recipient, Item 18 template save and blank-replacement changes
remain: performance/sub FSOs and requestor on To; facility FSOs, CSOs and
selected managers on CC. Whole-template insertion clears represented blanks.

All 1239 regression assertions pass against the exact build. Official and demo
pass native-browser checks. Script syntax, demo parity, documentation, manifest,
byte-identical rebuild and pdf-lib provenance gates pass. The 37-page manual is
updated; changed pages and the actual repository layout were visually reviewed.
The new controls/order rows wrap at 768px; the existing wide source-editor and
toolbar layout still requires horizontal scrolling at that width.
Official SHA-256:
`0963695b0c6e6eb108d90a86cd02a04896dbcfca0b0882cc13b224cfa9e9b0a6`.

Prior uncommitted v2.1.2 and v2.2.0 candidates and their demos are preserved.
The v2.2.0 official hash is unchanged. The live demo checkout is clean.
No commit, tag, push, release publication or production change was made.

Latest published release remains **v2.1.1 (Tool 2.142)**, signed tag at 0db06bc
on main; live demo commit 189bdbd. Publication, when requested, follows SETUP.md:
exact-commit public verify, signed tag, release asset/checksum/attestation checks,
then byte-exact demo replacement and served-hash verification.

Do not name development assistants or tools in this public repository's prose,
commits, tags or release notes. Sign this file Maintainer. Commit/tag signing
uses the owner's Windows OpenSSH agent; a stopped agent hangs on a hidden
passphrase prompt. Never type a passphrase.

## 2026-10-02 - prior v2.4.0 state and creation-only correction checkpoint

## Current State

Owner correction in progress: coverage is chosen only when creating an order.
The v2.4.1 candidate removes saved-order switching buttons and prevents source
review from changing existing coverage. Tests and release checks are pending.

Owner-approved draft option 1 is built as **v2.4.0 (Tool 2.146)** and verified
locally. It retains the existing tool layout. The candidate is not published.

- Main Add template creates prime contracts only; new entries appear first.
- Add task order beneath a prime creates a Task Order, BPA or Delivery Order
  with inherited Block 2A. Own-order templates use the same complete editable
  row and block editor as primes. Prime coverage keeps a compact reference.
- Explicit prime/own buttons retain saved own-template edits when switching.
  Source versions and existing workflows remain immutable; changed, removed or
  newer sources require review before creating another outgoing workflow.
- Program is an independent repository field, with a filter and CSV column.
  Contract/order search and view-only newest/contract/program sorting remain.
- All matching groups and entries scroll continuously. There are no pages or
  display caps. Full block editors load on demand. Filtered groups can collapse.
- Duplicate warnings use normalized prime/order identity only. Shared wording
  across different contracts is allowed. Inline Compare and reviewed-copy
  decisions remain; legitimate prime-following references are not duplicates.
- The extra source dropdown/View source strip is removed. Saved-source review
  is available when needed with readable DD254 item names.

The v2.3 separate order/source store, idempotent migration, frozen workflow
provenance and JSON/backup/import paths remain. The v2.2 recipient, Item 18
template save and blank-replacement behavior is retained: performance/sub FSOs
and requestor on To; facility FSOs, CSOs and selected managers on CC.

All **1,260 regression assertions** pass against the exact candidate. Official
and demo pass native-browser checks. Syntax, demo parity, documentation,
manifest, byte-identical reconstruction and pdf-lib provenance gates pass.
The 37-page manual is updated; changed/adjacent pages and actual repository
interactions were visually reviewed. At 768px the new rows and controls wrap;
the existing narrow toolbar still needs horizontal scrolling.
Official SHA-256:
`08892c857a7f81fc7ee684f082a2740d09f21e202187a554c0cdb7a82e89c562`.

Prior uncommitted v2.1.2, v2.2.0 and v2.3.0 candidates and demos are preserved.
The v2.2.0 and v2.3.0 official hashes are unchanged; live demo checkout is clean.
No commit, tag, push, publication or production change was made.
Latest published release remains **v2.1.1 (Tool 2.142)**. Publication, when
requested, follows SETUP.md and its exact-commit release checks.

Do not name development assistants or tools in this public repository's prose.
Sign this file Maintainer. Signing uses the owner's Windows OpenSSH agent;
a stopped agent hangs on a hidden passphrase prompt. Never type a passphrase.


## Log

2026-10-02 Maintainer — Created v2.4.1 for creation-only DD254 coverage.
Saved selections and source history are retained; verification pending.

2026-10-02 Maintainer — Completed approved option 1 as v2.4.0. All 1,260
assertions and release gates pass. Prime/own switching, full editable children,
program navigation, continuous scrolling and filtered collapse were verified.
The manual and build facts match; prior candidates and production are preserved.
Earlier working state moved verbatim to HANDOFF-archive.md.

## Moved from HANDOFF.md on 2026-11-09 (size cap) - state and log through v2.18.0

**v2.17.0 (Tool 2.166), build b1f6c094, IS published**: signed tag at 4e63153
on `main`; 12/12 checksums, attestation (official b1f6c094..., demo
cdf0e01a..., ref refs/tags/v2.17.0, commit 4e63153), byte-identical kit
rebuild, no bytecode, downloaded build smoke PASS; live demo dd254-interactive
cd18fc3, served by Pages and byte-identical to the attested asset.

What v2.18.0 changes, build 78bd3892. The owner's report: the template row
offered bare manager names with no programme and no narrowing, and the create
dialog listed a manager with one of their programmes. Both lists read the
single `program` field, which since v2.15.0 holds only the first.

**A manager is now offered once per programme they run.** `smPairsFor(program)`
is the list, `smPairLabel` the label, `smPairParse` reads one back - exact name
first, then split from the right and checked against that manager's own
programmes, so a manager whose name contains the separator still resolves. The
row's manager control has its own datalist `ctSmList_<i>` because the options
depend on the row, and `ctSmProgRender` ends by calling `ctSmListRender` while
the programme input calls `ctSmProgRender` - the two controls narrow each other
in both directions. A manager-programme mismatch is reported on the row, not
resolved: it is usually the programme that is wrong.

**The create dialog lists every programme** and records `programs`, leaving
`program` blank where the manager runs several - the rule the template row has
followed since v2.15.0. `dashSecurityManagerLabel` and `distSmAdd` read
`smPrograms`, so a record written before this reads unchanged.

1560 assertions pass (nine new, none restated - the v2.15.0 manager assertions
all still hold), all five gates pass, both builds pass the native-browser smoke
test, whose new `smPairsOk` drives the pair list and the dialog in a real
browser.

**v2.16.0 (Tool 2.165), build 91f1fc44, IS published**: signed tag at b911416 on
`main`; 12/12 checksums, attestation (official 407ad934..., demo 3bc5d2b6...,
ref refs/tags/v2.16.0, commit b911416), byte-identical kit rebuild, no bytecode,
downloaded build smoke PASS; live demo dd254-interactive 2d25ebf, served by
Pages and byte-identical to the attested asset.

What v2.17.0 adds, build b1f6c094. Three things the owner asked for in one
message, plus one thing diagnosed and deliberately NOT shipped.

**Contract template can be made mandatory**, beside the standard-language
setting that already worked that way. `ctRequiredError()` is an ordinary
finding, raised in both places `slRequiredError` is, so it holds the status at
Draft and can be set aside with a reason. `ctTplUsedLabel()` answers "was a
template used" three ways - the picker, `DD254_CT_APPLIED`, and the carried
snapshot's `srcLabel` - because the library's own apply sets only the last.
`ctLangSrcData` now records the template's name even when it carries no wording
or attachments, which is what makes that third answer exist.

**Done says what is outstanding.** `nextStep` on the last step re-runs the
validation pass and reports `DD254_ERRORS` through `uiAlert`, and says plainly
when the list is empty.

**Text wraps** in Item 13 and in both repositories' editors: `overflow-wrap:
anywhere` beside the `white-space: pre-wrap` that keeps the line breaks the
Item 13 scanner anchors on.

1551 assertions pass (eight new, one restated), all five gates pass, both builds
pass the native-browser smoke test, whose new `reqSettingsOk` drives the
requirement and the Done report in a real browser.

**v2.15.2 (Tool 2.164), build 6ee1ced3, IS published**: signed tag at 629aedf on
`main`; checksums, the provenance attestation (official 6ee1ced3..., demo
87e15378..., ref refs/tags/v2.15.2, attested commit 629aedf) and a
byte-identical kit rebuild all verified from a fresh download; the downloaded
build passes the native-browser smoke test; live demo published as
dd254-interactive fe271cf..5a54267 and served by Pages, byte-identical to the
attested asset. What it contains is below.

What v2.16.0 changes, build 91f1fc44. The owner reported the box-mode rule a
second time: "11D, I have it checked, applies when 11D is ticked. That language
only populates when 11D is ticked in the workflow. That is currently not how
it's working."

**A clause that waits is no longer asserted by its own template.** v2.15.1 made
the box govern the clause after application; what was still wrong is that the
template ticked the box itself, so the condition the mode exists to leave open
was true the instant the template was applied. `ctBoxDeferredIn(d,key)` is the
new reader, and `ctApplyDataToWorkspace` skips `ws.checks['c'+k]` for such a box
- the same shape as the 18f exemption - and takes its wording from the tick
already on the record rather than the template's. `ctApplySel` does the same.
A tick the record already had is left alone, so a Revision keeps what its
Original asserted and the wording then applies.

This CHANGES EXISTING TEMPLATES: wording with no setting recorded reads as
"waits for its box", so those templates now leave those boxes to the workflow.
The changelog and the manual both say to mark such wording **Always applies**
where the contract type is meant to assert it. The demo seed was updated the
same way - every demo template now declares its setting, and Meridian keeps 11d
waiting on purpose.

**Attachments had the same defect as the wording.** `ctTplAttachments` and
`dashDistAttachments` read only the picker above Item 13 and the Contract Type
label on the record, so a template applied from the library listed none of its
required attachments - on the form or on the issue screen. The v2.15.1 snapshot
(`ctLangSrc`) now carries `attText`/`attList` and the template's name, and both
readers consult it through `ctLangSnapshotOf`.

1539 assertions pass (nine new, eight restated), all five gates pass, both
builds pass the native-browser smoke test, whose restated `boxGateOk` fails
against v2.15.2.

What v2.15.2 fixes, build 6ee1ced3. One report, two ways round, plus one thing
found while testing it.

**The Item 13 supported-effort line now follows the task order's coverage.** A
task order has no field of its own on the DD Form 254, so the tool owns a
leading line in Item 13 naming the effort. It was written by exactly one path -
`supSync`, the form writer - and every DD-254 generated from the order
repository is composed and saved as a workspace BEFORE it is opened. So an
order running under its prime's DD-254 went out with the order field filled and
Item 13 silent. `ctApplyDataToWorkspace` now reconciles the line on the
workspace it builds, which also covers a dashboard card updated in the
background.

The other half: an order WITH its own DD-254 kept the line while Item 2a
already carried `PRIME | Task Order N`. `supBuild` is now
`supWant(supNum(),supStandalone())`, so no line when the DD-254 is the order's
own, and the `iStandalone` handler calls `supSync`. Section 74's assertion "the
Item 13 reference line still appears" was **reversed** on the owner's
instruction and now reads "gives way to Block 2a"; the whole rule lives in
section 144. Item 2a's combined format was left exactly as it was - the owner's
example used a colon, which was read as describing the composition rather than
specifying a separator, and it is flagged for them.

`dashOpen` reconciles the line under the same `I13_FINAL_STATUS` guard as
`cmaSync` and `slAutoApply`, so older task-order records converge on open and
an Issued one is untouched.

**Also fixed: `dashSaveNow` read `DASH.current` again after awaiting.** It
reads the record, awaits the store, collects the live form, then used
`DASH.current` for the fallback record - so closing or switching records mid-save
wrote the open form onto the record just left, or wrote one with `id:null`,
which IndexedDB rejects and the operator sees as an unexplained storage
failure. The id is captured once and the save is abandoned if it is no longer
the open record. Proved against the published v2.15.1 build, which overwrites
the closed record; it is what made the new section crash the suite, which is
how it was found.

1530 assertions pass (eight new), all five gates pass, both builds pass the
native-browser smoke test, whose new `supLineOk` fails against v2.15.1.

Latest published release: **v2.15.1 (Tool 2.163)**, build a1178052. Signed tag
at b180205 on `main`; assets, checksums, the provenance attestation and the kit
rebuild all verified from a fresh download (official a1178052..., demo
5cb3bebb..., ref refs/tags/v2.15.1, attested commit b180205, rebuild
byte-identical, no bytecode in the kit); the downloaded build passes the
native-browser smoke test; the attached documents are this version's. Live demo
published as dd254-interactive fe271cf, staged blob byte-identical to the
attested demo asset and now served by Pages.

Corrected after the tag, so it ships with the next release rather than being
patched onto this one: the security fact sheet's date line read 24 October 2026
in v2.13.0 through v2.15.1. Only its version was being moved at release time.
SETUP.md step 1 now says both lines move. The published v2.15.1 fact sheet
still carries the stale date; it is a documentation asset, so it can be
replaced with `gh release upload --clobber` plus a regenerated SHA256SUMS.txt
if that is ever wanted.

What v2.15.1 fixes, build a1178052. One report: "the 11d language is inserted
and I have to delete it by hand."

**An Item 10/11 box governs its own template wording again.** The box trigger
resolved its wording through `ctActiveTpl` — the picker above Item 13 —
and nothing else. Every other path that applies a template leaves that picker
alone, and `ctFind` reads TPL_CT only, so a **Contract Type** template (TPL_B13)
could never be the active one at all: for that whole repository the box did
nothing. The clause arrived with the template, unticking left it on the form,
and ticking a box the template had left alone inserted nothing.

Applying a template now writes what it says per box into a hidden `ctLangSrc`
field on the form, and `ctLangSourceFor(key)` reads the picker first and that
snapshot second. A snapshot and not a reference, deliberately: what the box has
to withdraw is the wording that is on the form, not what the template says
today — there is an assertion for exactly that.

Two more in the same mechanism. Whole-template application decided what to
write from the template's own ticks, so wording marked **always applies** was
dropped whenever the template left its box alone — the one case the setting
exists for. And the editor only showed wording while the template ticked that
box, so **"applies when its box is ticked" could not be written at all**: the
tick is what makes a template assert the box. Wording is now shown for an
unticked box, which is what "kept ready" looks like.

Item 11c's two wordings now also apply on the whole-template path, through the
one function `ctLangFromData`. `cavPurposeForWs(ws,live)` exists because
`cavPurposeNow` reads the open form: a record written in the background would
otherwise be given whichever DD-254 happens to be on screen.

1522 assertions pass (ten new, section 143), all five gates pass, both builds
pass the native-browser smoke test, and the demo was driven in a real browser:
Task Order 0042 — Meridian asserts 11c and keeps an 11d clause ready.

`browser_smoke.js` gained `boxGateOk`, which **fails against v2.15.0** —
worth knowing because that is twice now that the browser caught what the jsdom
suite was green on.

Latest published release: **v2.15.0 (Tool 2.162)**, build 769f90f9. Signed tag
at 3f5a4e1 on `main`; assets, checksums, the provenance attestation and the kit
rebuild all verified from a fresh download (official 769f90f9..., demo
c73d3d95..., ref refs/tags/v2.15.0, attested commit 3f5a4e1, rebuild
byte-identical, no bytecode in the kit); the downloaded build passes the
native-browser smoke test; the attached documents are this version's. Live demo
published as dd254-interactive 21a5ffa, staged blob byte-identical to the
attested demo asset.

What v2.15.0 contains, build 769f90f9. Three things the owner asked for.

A **security manager is one listing however many programmes they run**.
`programs` is the record and `program` is mirrored to the first of them on
every write, so the party dialog, the duplicate detector, the CSV and an older
build all still find the single value they expect. Assigning a manager to a
contract template fills the programme when they run one and leaves it blank
when they run several, naming the choices — the same rule the requester
search follows for a shared address.

**Block 18f stopped disappearing.** The report was "18f is not carrying over on
a revision"; the carry was never broken. A probe against v2.14.1 showed
dashSpawn deep-copies it and the form shows it, and that the loss was the first
template applied afterwards: whole-template application was treating 18f as a
section to replace including blanks. It is now exempt — 18f is an
instruction to send somebody a copy, not a property of the work — and a
template that ticks 18f without naming anybody no longer blanks the address on
the form, which used to leave a ticked box the issuance gate refuses to send.

**Item 11c can carry a testing wording and a production one**, chosen by the
caveat engine, which now asks what the effort is. `ctLangOf` is where the
choice is made, so every insertion path gets it without knowing the rule. A
template with no variants, or an engine that is off or unanswered, behaves
exactly as before.

1512 assertions pass (24 new), all five gates pass, both builds pass the
native-browser smoke test, and all three features were driven in a real browser
against the demo build.

Two assertions were restated rather than deleted, both encoding the 18f rule
that changed: the jsdom full-replacement guard and `templateReplaceOk` in
browser_smoke.js. The browser one is the reason to keep reading that file:
**the smoke test is the only thing that caught it** — the jsdom suite was
green.

Note for the next release: `make_build_facts.py` runs BEFORE `make_sbom.py` and
`make_rule_catalog.py`. Build facts rewrites rebuild_kit/manifest.json, and an
SBOM generated first no longer matches it.

Latest published release: **v2.14.1 (Tool 2.161)**, build c7c30816. Signed tag
at 783a4f2 on `main`; assets, checksums, the provenance attestation and the kit
rebuild all verified from a fresh download (official c7c30816..., demo
9e1b28f5..., ref refs/tags/v2.14.1, attested commit 783a4f2, rebuild
byte-identical, no bytecode in the kit); the downloaded build passes the
native-browser smoke test; the attached documents are this version's. Live demo
published as dd254-interactive 4072f59, staged blob byte-identical to the
attested demo asset.

What v2.14.1 contains, build c7c30816.
The demonstration portfolio gains the people who requested its DD-254s. Every
example now carries a requester, chosen by the contractor's CAGE on Item 6, and
the requester repository is derived from those examples rather than written
beside them: completedCount counts that person's Issued examples. Two of the
four share one programme-desk address, so the demo shows the case the create
dialog refuses to guess at. Until now the demo seeded no requester at all, so
`Manage → Requesters` opened blank and the v2.14.0 requester search had
nothing to search.

One defect fixed, found by driving the demo once it had data: a requester name
filled in from one address stayed in the field when the address changed. Pick a
known address, the name fills in; switch to a shared address and the dialog
said "the name is not filled in" with the previous person still showing. A
DD-254 created there would have recorded the wrong requester. A name the dialog
wrote is now withdrawn when the address stops identifying one person; a name
the operator typed is still never touched. The first of the two new assertions
fails against v2.14.0.

Why a version bump for what began as demonstration data: the demo build is an
attested release asset, and an attested asset is never replaced under its own
tag. Changing the seed means a new version.

1490 assertions pass, all five gates pass, both builds pass the native-browser
smoke test.

Note for the next release: run `make_build_facts.py` BEFORE `make_sbom.py` and
`make_rule_catalog.py`. Build facts rewrites `rebuild_kit/manifest.json`, and an
SBOM generated first no longer matches it — check_documentation catches it,
but only after the fact.

Latest published release: **v2.14.0 (Tool 2.160)**, build b45d553c. Signed tag
at fc84ef0 on `main`; assets, checksums, the provenance attestation and the kit
rebuild all verified from a fresh download (official b45d553c..., demo
89eb2330..., ref refs/tags/v2.14.0, attested commit fc84ef0, rebuild
byte-identical, no bytecode in the kit); the downloaded build passes the
native-browser smoke test; the attached manual, ISSM brief, fact sheet,
release assessment and implementation map are all this version's. Live demo
published as dd254-interactive 1809a03, staged blob byte-identical to the
attested demo asset.

What v2.14.0 contains, build b45d553c.
The language a DD-254 may use now lives in one place, beside the form, and
cannot be hidden. The left rail lost its tab, its stored open/closed state and
the `dd254_left_banner` key; the right-hand panel lost its Standard Language
and Contract Templates That Fit sections, which were duplicate lists that could
only look at a library the rail can insert from. The rail took over everything
those sections did, and gained Apply for contract templates.

Template language now carries one of two modes, chosen beside the wording:
always applies, or waits for its own Item 10/11 box. The intake caveat
checklist is gone with it — it was a second gate on the same clause, and
three ways to suppress one clause is why clauses were silently not appearing.

A contract-template row states its name, programme, scenario and Item 1a level
as four controls, the way a standard-language row has since v2.12.0; the level
and scenario moved out of Edit blocks rather than being copied onto the row.
The requester e-mail field searches the requesters on file and fills the name
from the match.

Three defects fixed, each of which predates this work:
- per-box template language never fired on a template matched at intake, because
  the draft did not record which template it came from (`ctActiveTpl()` was
  null). Shipped broken in v2.12.0; section 136 fails without the fix.
- the removed contract panel's Apply called `ctPickContractType` with an id
  where it expects an array, so it would have thrown.
- the demo seed guessed a template's programme from its label with `/ALDER/i`,
  and "Calder Aerospace" matches, so the CEDAR template was tagged ALDER.

1487 assertions pass, all five gates pass, both builds pass the native-browser
smoke test, and all six previously tagged build files still match their tags
(checked per the note below before any rebuild).

Known gap, deliberate: the demo cannot show the requester search, because its
seed creates no requester records and its drafts carry no requester details.
Extending the demo portfolio with requester personas was out of scope here.

Latest published release: **v2.13.0 (Tool 2.159)**, build ce0bee7e. Signed tag
at 2ea07bf on `main`; assets, checksums, the provenance attestation and the
kit rebuild all verified from a fresh download (official ce0bee7e..., demo
b73dd458..., ref refs/tags/v2.13.0, attested commit 2ea07bf, rebuild
byte-identical); the downloaded build passes the native-browser smoke test;
live demo published as dd254-interactive 1fd4bfc and served byte-identical.

What v2.13.0 contains, build ce0bee7e.
Contract templates now offer what fits the open DD-254 the way standard
language already did: a template records a programme, an Item 1a level and a
purchase/bids scenario, and a new "Contract Templates That Fit" panel lists the
matching ones beside the form with the rest one link away. All three keys may
be left as Any, and a template saved earlier reads as Any on every one, so no
library shrinks when this version is installed. The Item 1a level is its own
field and deliberately not `data.cls`, which is the form's CUI marking.

Layered, not rebuilt: orders and coverage, source provenance and duplicate
detection are untouched, and section 135 asserts they still exist. 1473
assertions pass, all five gates pass, both builds pass the smoke test.

Latest published release: **v2.12.0 (Tool 2.158)**, build 2fae3050. Signed tag
at 276a4c3 on `main`; assets, checksums, the provenance attestation, the kit
rebuild and the pdf-lib check all verified from a fresh download (official
2fae3050..., demo 3008ba49..., ref refs/tags/v2.12.0, attested commit 276a4c3,
rebuild byte-identical, no bytecode in the kit); both downloaded builds pass the
native-browser smoke test; live demo published as dd254-interactive 4cb662e and
served byte-identical.

The published rebuild kit now has three parts rather than four — no
`02_dd254_flat.b64` — and still round-trips byte-identically, which is the
retired payload proven end to end from a published artifact rather than
locally.

## How v2.12.0 was built — branch `argon-port`, now merged

Eight feature commits on `argon-port` off d9d6bab. **1460 assertions pass; both
builds pass the native-browser smoke test; every commit was smoke-tested before
it landed.** The Argon prototype (untracked, in `dd254-interactive/`) was
rebuilt on v2.11.0 rather than adopted: it measurably descends from the shipped
v2.11.0 (it carries DIST_CC_ALWAYS, which exists in no earlier build) but had
deleted the flat PDF writer and the Item 13 toolbar and drifted elsewhere.

Owner decision, 23 October 2026: ACCEPT both deletions. The dynamic XFA form is
the only export and Item 13 is plain text. Raised twice, decided twice.
Consequence recorded beside the removal and in the changelog: an XFA form cannot
be digitally signed in the free Adobe Reader without Reader Extensions usage
rights, so signing needs Acrobat.

**v2.12.0 is cut and gated**, build fbbbf4e2. 1460 assertions pass, all five
gates pass, and both builds pass the native-browser smoke test.

Retiring the flat payload rippled through four release scripts, all of which
assumed it was always present: `make_build_facts.py` threw,
`rebuild_kit/split.py` would have written an empty part, `rebuild_kit/
rebuild.py` read a file that was no longer cut, and `make_sbom.py` indexed a
component that no longer exists. All four now treat the flat payload as
optional and describe only what a build actually carries. The XFA payload
stays mandatory: it is the official export. The ISSM brief's stated file size
moved from 2.3 MB to 1.7 MB.

Done: merged, tagged, published, demo refreshed, all verified from a fresh
download.

Open for whoever picks this up: Argon's own prototype files were mirrored into
`01_TOOL/`, the repository root and `dd254-interactive/` on 23 October. They
are untracked, so none of them is in the release, but they are clutter in the
canonical source tree and `DD254_Interactive_Argon.HTM` sitting in `01_TOOL/`
is the kind of thing a future `newest_build()` change could trip over. Ask the
owner before removing them.

Both gaps are now closed: REQ-11's always-insert flag has a control beside each
Item 10/11 language box in the template editor as well as the CSV column, and
the caveat engine surfaces in the intake dialog as well as the banner, which is
the architecture's hybrid option.

Closing them found one worth recording. The intake caveat checklist had been
reported as built when it was not: an edit lost its anchor and was never
written, so the dialog collected checkboxes nothing rendered and the choice was
never recorded. Every caveat assertion still passed, because they all called
the data layer directly. Section 134 drives the dialog itself, which is the
only thing that would have caught it.

## Current State as it stood (v2.11.0 and earlier)

Latest published release: **v2.10.0 (Tool 2.156)**, which carries v2.9.1 as
well; v2.9.1 was built and gated but never tagged, so the two ship under one
tag. Signed tag at db385ab on `main`; assets, checksums, the provenance
attestation, the kit rebuild and the pdf-lib check all verified from a fresh
download (official aecc5ce2..., demo e1d730a0..., ref refs/tags/v2.10.0,
rebuild byte-identical, no bytecode in the kit); live demo published as
dd254-interactive f3ceebc.

Latest published release: **v2.11.0 (Tool 2.157)**, build e595b104. Tag at
ec9c08a on `main`; assets, checksums, the provenance attestation, the kit
rebuild and the pdf-lib check all verified from a fresh download (official
e595b104..., demo 15ed0d7a..., ref refs/tags/v2.11.0, attested commit ec9c08a,
rebuild byte-identical, no bytecode in the kit); the downloaded build passes the
native-browser smoke test; live demo published as dd254-interactive fec0899 and
served byte-identical. The configurable
distribution rule, from the owner decision of 17 October 2026. The issuance To
line is now everyone the DD-254 has to reach, and is not configurable: the
requestor, the Item 7 FSO of the receiving facility, every Item 8
performance-location FSO, the cognizant security office, and any Block 18f
address. CC carries whatever the operator entered on the form themselves -- the
hand-typed FSO list and managers added with Add to CC -- plus the Security
Manager and the Item 6 FSO when the office ticks them under Manage -> Settings,
and those two DEFAULT TO OFF. Issuance is blocked rather than merely warned when
a required recipient applies to a DD-254 and has no address; "applies" is why a
prime DD-254 with no Item 7 is still issuable. 1408 assertions pass; all five
gates pass; both builds pass the native-browser smoke test; the kit round-trips
byte-identically.

NOTE for whoever ships this: it is a behaviour change on upgrade. The Security
Manager and the Item 6 FSO stop being e-mailed until someone turns them on. The
Item 6 FSO moved CC -> To in v2.10.0 and now leaves the e-mail entirely unless
copied: two moves in two releases for the same recipient, which is called out in
the changelog and the release assessment.

What v2.10.0 contains, build aecc5ce2:
Owner specification of 9 October 2026, implemented on the current product
rather than on the v1.12.0 copy it was written against (owner decision, same
day): requester repository and intake, solicitation intake with Block 2c and
its due date, Block 2b required on an Original, template matching at creation,
work-identifier precedence, and the Security Manager snapshotted and placed on
the issuance To line. Full Backup is version 5; version 4 still restores.
1395 assertions pass; all five gates pass; both builds pass the native-browser
smoke test. NOTE: the Item 6 facility FSO moved from CC to To.

Carried by v2.10.0: **v2.9.1 (Tool 2.155)**, build c5b337d6. One
owner request of 7 October 2026: the Standard Language panel lists the entries
written for this DD-254's programme and Item 1a level rather than the whole
library, with the rest one link away. 1367 assertions pass; all five gates pass.

Latest published release: **v2.9.0 (Tool 2.154)**, signed tag at 3ab69c0 on
`main`; assets, checksums, the provenance attestation, the kit rebuild and the
pdf-lib check all verified from a fresh download (official 4b7abae7..., demo
beb7ab11..., ref refs/tags/v2.9.0, rebuild byte-identical, no bytecode in the
kit); live demo published as dd254-interactive 2634483.

What it carries: Three owner reports of
6 October 2026: the form picker could not find a task order that follows the
prime, orders could not be deleted, and an order's coverage could not be
changed after creation. Standard language was reworked rather than extended -
the owner's intent is that it is ALWAYS inserted, from the programme and the
Item 1a level, so the v2.8.0 creation-time chooser is gone. A fourth request of
the same day put a DD-254 template picker on the dashboard card beside the
contract-type one, both searchable type-aheads because the libraries run to
hundreds or thousands of entries. The first cut of that was a row of pickers
in the dashboard toolbar, which was the wrong thing and has been removed; the
owner wanted it on the card, where contract type already was. A fifth request,
on 7 October 2026, replaced the free-text title box: a new Solicitation or
Original now asks for the person, the prime contract number, an optional
subcontract number and an e-mail, composes the name from them, and writes the
numbers to Items 2a and 2b and the e-mail to the requestor. The pencil reopens
the same fields. 1359 assertions
pass against build 4b7abae7; all five gates pass, the kit round-trips
byte-identically and the native-browser smoke test passes. Each change was
driven against the published v2.8.0 first and reported absent there.

Latest published release: **v2.8.0 (Tool 2.153)**, carrying v2.7.2 as well.
Signed tag at 3c37f72 on `main`; assets, checksums, the provenance attestation,
the kit rebuild and the pdf-lib check all verified from a fresh download
(official 1deac142..., demo cea149bc..., ref refs/tags/v2.8.0, rebuild
byte-identical, no bytecode in the kit); live demo published as
dd254-interactive 6757fba. The SBOM, the rule catalog and the ISSM brief are
attached as release assets for the first time, so the brief no longer promises
evidence the download lacks.

The first v2.8.0 attempt failed and its tag was moved. The release workflow
stopped at "Re-run every check" because a new test slept 200ms before looking
for a dialog that a hosted runner had not built yet; nothing was staged,
attested or published. The tag was deleted (no release existed for it) and
recreated at the fixed commit. Every dialog wait in the copy and
standard-language tests now polls through the suite's own waitFor/waitDlg
helpers, which had been there all along.
Three owner reports of 6 October 2026: a copy carried the original's workflow
(holds, distribution, countersignature, Blocked status), the Contract Type
repository had a security-manager box with no picker behind it, and the
standard-language work had not been built. All three are done: 1314 assertions
pass against build 1deac142, all five gates pass, the kit round-trips
byte-identically and the native-browser smoke test passes. v2.7.2 (the copy fix
alone, build 587abc15) is committed at f4c31c3 and preserved, as v2.7.0 was.
Tagging waits on the owner.

Latest published release: **v2.7.1 (Tool 2.151)**, which carries v2.7.0 as well;
v2.7.0 was built and verified but never tagged, so the two ship under one tag.
Signed tag at 86cdc61 on `main`; assets, checksums, both HTML attestations, the
kit rebuild and the pdf-lib check all verified from a fresh download (official
144c5f6d..., demo 0a05b87b..., ref refs/tags/v2.7.1, rebuild byte-identical);
live demo published as dd254-interactive aabb31c and served from Pages at the
attested demo hash.

v2.7.0 removed the contract-type chooser from origination and gave contract
vehicles their own picker in the Checklist and Templates panel. v2.7.1 fixes a
defect the owner found in that area: a task order carrying its own DD-254 could
not be found in the form's template picker at all, because orders live in their
own store and `buildCtSelect` read only the template store. Own-coverage orders
are now listed under prime contract, order number and type; a selection resolves
to the template bound to the order, that template is not listed twice, and an
order awaiting source review is shown but disabled.

v2.7.1 also corrects an authority: box 11j cited DoDD 5205.02E for the rule that
Item 14 must be YES. The obligation is in the DD Form 254 Instructions, Item
11j(1), confirmed verbatim against the approved library. DoDD 5205.02E is the
OPSEC programme directive and is now named as that. Same defect class as the CUI
marking and the Item 17 signature location: right rule, wrong authority.

**CI browser, read this before trusting a red verify.** On 5 October every
workflow run began failing at the headless browser step, including on unchanged
`main` -- Chrome would not start on the hosted runner and the harness reported
only "timeout waiting for Chrome DevTools port", because it captured Chrome's
stderr and discarded it. `browser_smoke.js` now reports the browser, the sandbox
state and what Chrome said; `DD254_BROWSER_CI=1` (set by both workflows) adds
`--no-sandbox` and `--disable-dev-shm-usage`, and a local run keeps the sandbox.
`DD254_BROWSER_PATH` overrides the browser. Whether the flags are sufficient is
unproven: the fault could not be reproduced locally, and CI is the first test.
1292 regression assertions pass locally against the shipped bytes.

Still open from the owner's list: a Settings switch making Standard Language
mandatory (auto-insert and block), and the program/classification prompt at
creation that selects the matching Standard Language entry. Standard Language
entries have no program or classification field yet; the program vocabulary is
to come from the Security Managers library, which already carries one.
Also open: the reported 18f copy-then-paste defect could not be reproduced in
four separate paths, and the owner is checking whether the Contract Type
template's summary line shows "18f addr" - if it does not, the tick was never
stored in the template and the paste is correctly applying nothing.

- Prime/own coverage is chosen only in Add task order. Saved order headers
  show the coverage as a label and have no switching buttons.
- Source review and missing-own-template repair stay within saved coverage.
  Older records retain their existing choice, inferred from their current
  source mode or immutable snapshot. Review status does not erase the choice.
- Own-order templates retain the same complete editable row and block editor
  as prime templates. Existing source versions and workflows remain unchanged.
- v2.4 prime-only creation, newest-first placement, program fields/filter,
  contract/order search, continuous scrolling, lazy editors, group collapse and
  normalized prime/order duplicate flags remain.
- v2.3 separate order/source storage, migration and frozen workflow provenance
  remain. Full Backup, language JSON and packs retain the saved coverage field.
- v2.2 recipient, Item 18 save and blank-replacement behavior remains:
  performance/sub FSOs and requestor on To; facility FSOs, CSOs and managers CC.

All **1,264 regression assertions** pass against the exact candidate.
Official and demo native-browser checks, syntax, demo parity, documentation,
manifest, byte-identical reconstruction and pdf-lib provenance gates pass.
The 37-page manual and changed instructions were visually reviewed, as
were the actual repository creation form, saved labels and full child editor.
Official SHA-256:
`07de4ee987d09af095be961c1a646e4786e5531581506275da9d6d604e63bebd`.

Prior uncommitted v2.1.2, v2.2.0, v2.3.0 and v2.4.0 candidates/demos remain.
v2.4.0 retains its prior SHA-256. The live demonstration remains untouched.
No commit, tag, push, publication or production change was made.
Latest published release remains **v2.1.1 (Tool 2.142)**. Publication, when
requested, follows SETUP.md and its exact-commit release checks.

## Log entries (2026-10-24 and earlier)

2026-10-24 Maintainer - Published v2.13.0: contract templates offer what fits
the open DD-254, the way standard language already did. Same three keys -
programme, Item 1a level, purchase/bids scenario - in the same order, and the
same panel beside the form. Layered on the repository rather than replacing
it: orders and coverage, source provenance and duplicate detection are
untouched, and section 135 asserts they still exist, because the risk in
"rebuild it like the other one" is losing the parts the other one never had.

The Item 1a level is its own field and deliberately not data.cls, which is the
form’s CUI marking - a different question from the clearance the work needs.

Also removed the Argon prototype files the owner approved clearing: sixteen
untracked paths across 01_TOOL, the repository root and dd254-interactive,
plus an empty vitest cache in the demo repo. The demo repo is now index.html
alone. Nothing tracked was touched and the gates stayed green afterwards.

2026-10-24 Maintainer - Published v2.12.0, the Argon prototype rebuilt on
v2.11.0. Verified from a fresh download rather than from the workflow result:
every published checksum, the official build against the local one, the
attestation subject/digest/ref/commit, the kit round-trip from the published
tarball, pdf-lib against upstream 1.17.1, and the smoke test run against both
downloaded files. The kit now ships three parts rather than four and still
rebuilds byte-identically, which proves the retired flat payload end to end.

The release changes two things people will notice: the official export is the
dynamic XFA form and nothing else, so signing needs Acrobat rather than the
free Reader; and Item 13 has no formatting buttons. Both were owner decisions,
raised and confirmed twice, and both are stated in the changelog and the
manual rather than left to be discovered.

2026-10-19 Maintainer - Published v2.11.0 and the live demo. Verified from a
fresh download rather than from the workflow result: every published checksum,
the official build against the local one, the attestation subject/digest/ref/
commit, the kit round-trip from the published tarball, pdf-lib against upstream
1.17.1, and the native-browser smoke test run against the downloaded file. The
release changes who receives an issuance e-mail - the Security Manager and the
Item 6 FSO are now off unless ticked - which is stated in the changelog, the
release assessment and the manual.

2026-10-19 Maintainer - Cut v2.11.0 and narrowed the setting after the live
browser caught a defect the jsdom suite could not. The first cut made four
things optional, including the hand-typed FSO box and the Item 18 managers
added with "Add to CC". browser_smoke.js failed on managerDropdownOk, and it was
right to: those are decisions the operator has already made, on that DD-254, and
a global preference able to discard them makes a button they just clicked do
nothing. DIST_CC_ALWAYS now carries both unconditionally and DIST_ROLES holds
only the two the tool derives for itself - the Security Manager and the Item 6
FSO, which are the two the owner actually named. The smoke assertion was
restated to prove both halves: the facility FSO on neither line by default and
on CC once ticked, the manager copied either way. Worth remembering that the
regression suite passed 1407 green over this defect; only the real browser,
exercising the real button, found it.

2026-10-18 Maintainer - Built the configurable distribution rule on the working
build; not versioned, not tagged, not published. The owner answered four
questions on 17 October: the receiving FSO is Item 7 plus every Item 8
performance location deduped, optional roles default off, one global setting
rather than a per-DD-254 override, and a missing required recipient blocks
issuance rather than warning. One function, dashDistRequired, is the single
source of truth for the single-issuance gate, the bulk gate and the mail
builder, so a record cannot be issuable one way and not the other. Seventeen
existing assertions encoding the v2.10.0 To/CC rule were restated rather than
removed, and fixtures that could no longer be issued were given the addresses a
DD-254 now needs rather than having the gate relaxed to suit them. Twelve new
assertions cover the defaults, the toggles, applicability, both gates and the
backup. Settings now ride in a Full Backup beside the audit log, outside the
checksummed body, so there is no schema bump and older files still verify; they
are applied on restore only if the operator agrees.

2026-10-10 Maintainer - Published v2.10.0, carrying v2.9.1, and the live demo.
Verified from a fresh download rather than from the workflow result. The
release moves the Item 6 facility FSO from CC to To on every issuance e-mail,
which the owner was told twice before tagging: it is what the specification
asked for and it reverses an earlier deliberate choice.

2026-10-09 Maintainer - Implemented the owner specification as v2.10.0. The
spec named a v1.12.0 baseline in OneDrive whose hash matched; building there
would have forked the product back thirty tool versions, so the owner chose to
port the requirements onto the current line. Parts of the spec were already
built and were left alone. Three assertions encoding the previous To/CC rule
were restated rather than removed, and the browser smoke test with them.

2026-10-07 Maintainer - Published v2.9.0 and the live demo, verified from a
fresh download. One cosmetic drift found afterwards and corrected on main: the
security fact sheet shipped dated 6 October although the release went out on
the 7th. check_documentation.py asserts the fact sheet names the right version
but says nothing about its date, so the date can drift without failing a gate.
Not worth re-releasing for; it corrects itself in the next release.

2026-10-06 Maintainer - Built v2.9.0. Coverage switching returns after being
removed in v2.4.1: the reason it was removed (a saved source silently
re-pointed at language written for another scope) is addressed by dropping the
order to "source needs review" rather than by withholding the function. Two of
my own defects were caught by the new tests before release: the auto-insert
took an index across two separate library loads, so it inserted nothing and
reported success, and the suite was reading a stale 01_TOOL/dd254.htm because
the copy is made by hand - re-copy after every build edit.

2026-10-06 Maintainer - Published v2.8.0 and the live demo; verified both from a
fresh download rather than from the workflow result, including the first use of
attest-build-provenance v4 after the workflow actions were bumped off the
deprecated Node 20 runtime. Note for the next release: GitHub migrates the
ubuntu-latest label to Ubuntu 26 from 19 October 2026, which both workflows
will follow unless they are pinned.

2026-10-06 Maintainer - Built v2.8.0 for three owner reports: copies no longer
take the original's workflow events (they reconcile their own approval holds
instead, so copying is not a way past a GCA gate); the Contract Type repository
and Standard Language now render the security-manager and programme pickers,
whose programme options are derived from the Security Manager templates rather
than from whatever had been typed into the repository being edited; and
Standard language can be set to Mandatory, which offers a matching entry at
creation and blocks a DD-254 whose Item 13 carries none of the library wording.
Two earlier half-truths were corrected in passing: the copy dialog claimed the
opposite of what its code did, and the v2.6.0 test for the Contract Type
Program field passed while the picker behind it was never rendered.

2026-10-06 Maintainer — Published v2.7.1 and the live demo; verified both
from a fresh download rather than from the workflow result. Closed the
approval-package gap in the same pass: the ISSM brief still named v2.4.1 on a
v2.7.1 build, and promised an SBOM and rule catalog that no release attached.
Both documents and the brief are now release assets, and the brief's version
and stated file size are checked against the build the way the fact sheet is.
The attestation row no longer claims more than the attestation covers: only
the HTML files are attested.

2026-10-02 Maintainer — Completed creation-only coverage correction as v2.4.1.
All 1,264 assertions and release gates pass. Saved orders cannot switch
coverage through their header or source review; full editing and prior source
history remain. Manual/build facts match; production and prior builds preserved.
Earlier state and checkpoints moved verbatim to HANDOFF-archive.md.
