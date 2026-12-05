# HANDOFF — dd254-interactive-source

Last updated: 2026-12-02 by Claude

**Latest published release: v2.26.0 (Tool 2.178)**, build 5cb15dc9 (demo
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
