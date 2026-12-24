# HANDOFF — dd254-interactive-source

Last updated: 2026-12-22 by Claude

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

## Current State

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

Note for whoever edits this file next: the Bash heredoc path collapses
backslashes, so a JS escape written through one (
, —) arrives as a real
newline or character and breaks the script it lands in. Build them from
chr(92), or use the editor directly. It cost two broken builds this session.

Two notes for whoever edits the tests or the smoke harness next. The smoke
test's page code is delivered inside a template literal, so an escape written
there is consumed before the page sees it - build a newline in the page
(`String.fromCharCode(10)`) instead. And in the regression suite, a string
inside an `E("...")` call needs the escape doubled.

Note for writing tests here: a section that empties the draft store should
cancel the pending autosave first (`clearTimeout(DASH.timer)`), and `E()`
strings that set Item 13 need `\n` so the escape survives into the inner JS
string literal.

Release ordering, again: `make_build_facts.py` runs BEFORE `make_sbom.py` and
`make_rule_catalog.py`, because build facts rewrites rebuild_kit/manifest.json.
Note too that `02_DOCS/manual_source/build.py` writes `DD254_User_Manual.pdf`,
which is copied to `02_DOCS/DD254_Interactive_User_Manual.pdf` — the names
differ.

Watch for this next time: v2.12.0 was already tagged when that work started,
and the versioned v2.12.0 build files were rebuilt in place before anyone
noticed. They were restored from the tag (2fae3050) and the new work cut as
v2.13.0. A tagged artefact must never change under its tag; compare
`git show v<ver>:01_TOOL/DD254_Interactive_v<ver>.HTM` against the working copy
before assuming a rebuild was harmless.

Do not name development assistants or tools in this public repository's prose.
Sign this file Maintainer. Signing uses the owner's Windows OpenSSH agent;
a stopped agent hangs on a hidden passphrase prompt. Never type a passphrase.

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

Open question worth deciding before the next release: the cognizant security
office is required unconditionally, not "where it applies" like Item 7 and
Item 8. A DD-254 with no address in 6c, 7c or a performance location therefore
cannot be issued at all. That is what was specified, but it may prove awkward
at the solicitation phase, where the contractor is not yet known.

## Log

2026-11-09 Maintainer - Size cap. Moved the release-by-release detail for
v2.17.0 and earlier, the description of v2.18.0, the old Current State and
every log entry through 2026-10-24 verbatim to HANDOFF-archive.md. What
stays is the latest release, the open item, the standing notes, Next and
Open Questions, none of it reworded. Next and Open Questions were carried
over as they stood and were not re-validated.

Older entries: HANDOFF-archive.md.
