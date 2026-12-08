# DD Form 254 Reference Guide (separate PDF) - working brief

Branch: `feature/reference-pdf`. Written 2026-11-16 as a handover from the
session that built the first version, so that the PDF can be worked on its own
branch while the owner goes back to the tool on `main`.

**Status (2026-11-16): version 1 was rejected by the owner. Version 2 is built
to the design below and passes every check the generator can run; section 4.7
says what was built. The owner has opened two builds in Adobe Acrobat and said
"Works in Acrobat" of the second and of the third (section 4.9: everything
that may not be selected is blocked, advisor contradictions included). The
branch is rebased onto `main` at v3.2.0 (2026-12-08) and the guide rebuilt
from it passes every check; the tracked PDF is that build.** Nothing
here is released, pushed, or wired into the release workflow.

## 1. What the owner asked for, in their words

1. "would there be a way to make a spin off of this tool, where all it does is
   provide tool tips regarding the various blocks 10-11, text required in block
   13/14/15, areas that highlight DCSA's authority to inspect and enforce, and
   the advisory piece?"
2. "Would there be a way to make this a dynamic PDF?"
3. "build the separate reference PDF"
4. After seeing version 1: "good first attempt, but you missed the mark, there
   is no cross checking, the advistory quesionnnaire isn't the the same thing as
   the performance advisor and the access eligiblity advisor,"
5. Clarifying: "if a box is checked, it should follow the cross check rules, so
   you can't check conflicting boxes by the rules, and the advisor should state
   what is required like it does in the tool."
6. "Spawn a separate agent, a separate branch to manage the PDF. Take all the
   context from the PDF, put it in that branch, because I need to go back to
   working on the tool."

7. After opening the first build of version 2: "it would be cool though if the
   10 and 11 tick and cross check would like block off conflicting checks."
8. Same message, on the Access Eligibility Advisor (transcribed speech;
   "Sindwitty" is read here as CNWDI, and "10D RD" as the 10b RD row - that
   reading is this agent's, not the owner's): "I did Sindwitty, right? And I
   selected ComSec level, secret, RD level, secret, formerly restricted data,
   secret, secret, secret, secret. And like no error popped up, but it did say
   secret minimum use 10D RD when the requirement is top secret. There's like
   no error popping up, or there's no warning being like, hey, you can't do
   that."
9. Of the second build: "Works in Acrobat". Then: "Build in the rest of the
   logic."
10. Asked which logic, from three offered, they chose "Finish the blocking"
    (Items 1a, 1b, 14 and 15 offer only the choices the rules allow; a box
    another depends on is locked instead of refused after the click) and
    "Advisor contradictions block" (a choice the advisor calls a
    contradiction cannot be made at all - offered with the warning that the
    tool itself only advises there). Of the third, the caveat questionnaire:
    "Sorry, ignore the caveat questionnaire."

So the guide must have:

- **Tickable Block 10 and Block 11 boxes that obey the tool's cross-check
  rules.** A box that conflicts with what is already selected cannot be ticked,
  and the guide says which rule stopped it.
- **The tool's two advisors** - the *Access Eligibility Advisor* and the
  *Item 11 Performance Advisor* - asking their questions and stating what is
  required, with the same findings and authorities the tool gives.
- Tool tips for each Block 10/11 box, the text Items 13, 14 and 15 must carry,
  and DCSA's authority to inspect and enforce (these three were in version 1
  and drew no complaint).

"The advisory piece" is **not** the acquisition caveat questionnaire
(`cavEvaluate`). Version 1 embedded that; it is what missed the mark. Version 2
drops it unless the owner asks for it back.

## 2. What is on this branch

| File | What it is |
| --- | --- |
| `01_TOOL/make_reference_pdf.js` | Version 2 generator. Run from `01_TOOL`: `node make_reference_pdf.js` builds, checks and - only if every check passes - writes the PDF (about five minutes). `--quick` runs fewer random states and never writes. The write fails with EBUSY while the PDF is open in Acrobat: close it first. |
| `02_DOCS/reference_authority.json` | Part "DCSA's authority": ten points quoted verbatim from library release `doha-new-20261103`, each with its 32 CFR 117 paragraph and library page. Keep. |
| `02_DOCS/DD254_Reference_Guide.pdf` | Version 2 output, third build, 25 pages, from v3.2.0. Version 1 (14 pages, the file the owner rejected) is the first commit of this branch's history ("Reference guide PDF: version 1 and the brief for version 2"). |
| `HANDOFF.md` | Entry for this work (on this branch only; `main` has no pointer to it). |

`node_modules` is not tracked. From a worktree, point Node at the main
checkout's copy:
`NODE_PATH="<main checkout>/node_modules" node make_reference_pdf.js`.
jsdom there is 29.1.1; there is **no** acorn or other parser installed.

`01_TOOL/dd254.htm` is not tracked either: the generator reads it, so copy the
newest official build there first (`.github/scripts/newest_build.py` names it),
as the regression suite expects.

To look at a build without Adobe, set `DD_REF_PREVIEW` to a `.pdf` path outside
the repository. The build is copied there, with a second `_in_use` copy that
holds what the pages should show part-way through a session (boxes ticked, a
refusal, findings, hidden questions). Render either with PyMuPDF.

Version 1 structure worth keeping: jsdom loads `dd254.htm` and uses the pdf-lib
embedded in the page (`w.PDFLib`); per-box guidance comes from
`02_DOCS/make_rule_catalog.py` (`boxes(src)` -> id, label, desc, claims of kind
REQUIREMENT or NOTE); the document-level script is stored as a flate stream
under the catalog's `/Names /JavaScript`; `--check` reads the script back out of
the saved PDF and drives it in `vm`; everything interactive is also printed in
full so the guide is complete where scripts do not run.

## 3. The tool's rules, as read from `01_TOOL/dd254.htm` (v2.20.1, Tool 2.170)

Line numbers are for build `062dfcf9`; the owner is changing the tool on
`main`, so re-find by name.

### 3.1 Cross-check rules between boxes

What the tool **does at the moment of ticking**:

- `check10c()` (~1806): ticking 10c also ticks 10b.
- `check10f()` (~1819): ticking 10f sets Item 14 Yes and Item 15 Yes.
- `tgl11(key)` (~1836): ticking 11i or 11j sets Item 14 Yes.
- `run()` (~2185): with 11a ticked, boxes 11b, 11c, 11d, 11h, 11i, 11k get the
  class `dis` (cannot be ticked) unless already ticked; same for 11b against
  11a, 11c, 11d, 11h, 11i, 11k. Lists: `excl11a`, `excl11b` (~1834).

What `buildPanel()` (~2762) **reports as blocking errors** (the hard rules):

| Condition | Message |
| --- | --- |
| 1b above 1a (`order={C:1,S:2,TS:3}`; fires even when 1a is blank) | `Item 1b: Safeguarding exceeds FCL level — prohibited` |
| 11a and 1b is a level | `Item 1b: Must be None/N/A when 11a is checked` |
| 11b/11c/11d and 1b is None or N/A | `Item 1b: Must be set to classification level (not None/N/A) when 11b/c/d is checked` |
| 10c without 10b | `Item 10: 10c (CNWDI) requires 10b (Restricted Data)` |
| 10f and Item 14 No | `Item 14: Must be YES because 10f (SAP) is checked` |
| 10f and Item 15 No | `Item 15: Must be completed because 10f (SAP) is checked` |
| 10e1 and Item 15 No | `Item 15: Must identify Senior Intelligence Officer because 10e1 (SCI) is checked` |
| 11i and Item 14 No | `Item 14: Must be YES because 11i (TEMPEST) is checked` |
| 11j and Item 14 No | `Item 14: Must be YES because 11j (OPSEC) is checked` |
| 11h without 10a | `Item 10a: Must be checked when 11h (COMSEC Account) is checked` |
| 11a with any of `excl11a` | `Item 11a: PROHIBITED combination with <list>` |
| 11b with any of `excl11b` | `Item 11b: PROHIBITED combination with <list>` |
| 11c with 11a or 11b | `Item 11c: PROHIBITED combination with 11a/11b` |
| 11d with 11a or 11b | `Item 11d: PROHIBITED combination with 11a/11b` |

What it **reports without blocking, or as a requirement of the selection**:

- 11a: `Item 11a: Ensure Item 8a identifies where contractor will access classified info`
- every ticked box in `I13_ITEMS` (~2636, all 25 boxes) with no matching Item 13
  narrative: `Item <k>: <name> is checked but Item 13 has no matching narrative — add a "Ref. <k>:" paragraph`
- 10k / 11m ticked with a blank specify field (`i10k`, `i11m`): errors
  `Item 10k: "Other" is checked — the specify field must identify the type of information`
  and the 11m equivalent
- `11e + 11c:` / `11e + 11d:` recommend 11m; `11e + 11b:` not recommended
- `Item 11l: Should only be checked when Item 10j is also checked`
- 10j or 11l (or a CUI designation): `This contract involves CUI ... Item 13 must carry the GCA’s CUI protection guidance ...`
- 11f: `Item 11f: Ensure Item 13 identifies U.S. activity, city, and country of overseas performance`; and without 18d: `Item 18d: Should be checked for overseas access (11f)`
- 10g: `10g NATO: Item 13 must note NATO access briefing/debriefing is required`
- 10a without 11h and without 11a: `10a COMSEC: If accountable COMSEC at contractor facility, also check 11h. ...`
- Item 14 Yes with no text: `Item 14: marked YES — the additional security requirements must be described.`; Item 15 likewise (~3058)

Items 14 and 15 default to **No** in the tool.

### 3.2 The two advisors

Both are nonblocking, separate from `buildPanel()`, and end by storing their
findings: `window.DD254_ACCESS_ADVISORIES` and `window.DD254_ITEM11_ADVISORIES`,
each an array of `{kind, title, text, source}`. Kinds and their labels:
`conflict` POTENTIAL CONTRADICTION, `hold` ACCESS / WORK-START HOLD,
`evidence` EVIDENCE OR CLARIFICATION, `info` INFORMATION. The tool renders each
as label, title, text, then `Authority: <source>`, under a head line
("Advisory summary — N findings" / "Item 11 advisory — N findings") with a
count per kind and "Advisory only — never blocks".

`buildAccessAdvisor()` (~2219) reads: boxes `c10a`..`c10k`, `c11a`-`c11d`,
`c11h`, `c11l`; `fcl1a` (""/C/S/TS); `sfg1b` (""/NONE/NA/C/S/TS); `S.i15`;
`item13` (one regex, for 11c with 11d); `cuiCtrlBy`, `cuiCat`, `cuiPoc`; and
these selects (HTML ~1113-1158):

- snapshot, always shown: `advEntityType` (""/us/foreign/nato), `advActualFcl`
  (""/C/S/TS), `advFclStatus` (""/interim/final), `advActualSfg`
  (""/NONE/C/S/TS), `advOnsiteLevel` (""/NONE/C/S/TS)
- level per ticked category, row shown when its box is ticked
  (`.adv-cat-row[data-adv-for]`): `advLvl10a`, `advLvl10b`, `advLvl10d`,
  `advLvl10e2`, `advLvl10f` (S/TS), `advLvl10g` (NR/C/S/TS), `advLvl10h`,
  `advLvl10i`, `advLvl10k`; 10e1 and 10c show fixed text rows
- question groups, shown when the box is ticked: `advSciOptions` (10e1:
  `advSciScif`, `advSciAccredited`), `advSapOptions` (10f: `advSapfLevel`
  ""/NONE/S/TS, `advSapPso`), `advNatoOptions` (10g: `advNatoBasis`
  ""/gca/nato, `advNatoFscc`), `advComsecOptions` (10a: `advComsecAccount`),
  `advCuiOptions` (10j: `advCuiSource`), `advAccmOptions` (10i: `advAccmPlan`)

`buildItem11Advisor()` (~2375) reads: boxes `c11a`..`c11m`, `c10a`, `c10f`,
`c10j`; `sfg1b`; `item13` (non-empty, for 11m); `i11m`; `dist18d`; the checked
`i14` radio; whether any Item 8 block (`#perfBlocks > div[id^="perf-"]`) has
text; and one yes/no select per box, shown when the box is ticked
(`.adv11-q[data-adv11-for]`): `adv11aLocation`, `adv11bStorageOnly`,
`adv11cScg`, `adv11dStorage`, `adv11eRationale`, `adv11fDetails`, `adv11gDtic`,
`adv11hAccount`, `adv11iWritten`, `adv11jPlan`, `adv11kApproval`,
`adv11lCuiSource`, `adv11mAuthority`.

Both functions are plain: no arrow functions, no template literals, no
`includes`/`find`/`for-of`. They use `const`/`let`, `Array.from`, `.some`,
`.filter`, `.forEach`, `.trim`, and non-ASCII characters in strings (en and em
dashes, curly quotes). Their DOM surface is small: `document.getElementById`,
`document.querySelectorAll` (three selectors), `document.querySelector` (one),
`.value`, `.checked`, `.style.display`, `getAttribute`; plus the global `S`
(only `S.i15`).

## 4. Version 2 design

### 4.1 Principle

Do not rewrite the advisors. **Embed the tool's own function bodies in the
PDF's script and run them against a small stand-in for `document`** that reads
the PDF's fields. Cut each function at its `window.DD254_..._ADVISORIES=` line
(fail the build loudly if the marker is gone), append `return findings;`, turn
`const`/`let` into `var` outside string literals, escape every non-ASCII
character as `\uXXXX`, and wrap as `function ddAccess(document,S){...}` and
`function ddItem11(document,S){...}`. Polyfill `Array.from` and
`String.prototype.trim` if missing. Screen the result for `=>`, backticks,
`?.`, `...` (no parser is installed).

The box rules in 3.1 are short enough to port by hand as `ddHard(state)` and
`ddStated(state)`, **proved against the tool on every build** (4.4).

### 4.2 Stand-in rules for things the PDF does not have

- Item 13 text: treated as present but unread - a fixed placeholder that does
  not match the 11c/11d regex. So "Explain the combined 11c / 11d selection in
  Item 13" always shows for that pair (it states the requirement), and 11m
  depends on its question rather than always firing.
- Item 8 locations: treated as present, so 11a depends on its question
  (`adv11aLocation` asks exactly that).
- Item 13 narrative per box: reworded from the tool's warning to a requirement,
  `Item <k>: <name> is checked — Item 13 needs a "Ref. <k>:" paragraph`.
- Include real fields for `i10k`, `i11m`, `cuiCtrlBy`, `cuiCat`, `cuiPoc`,
  `dist18d`, Item 14, Item 15, `fcl1a`, `sfg1b`.

The check must set the tool up the same way (placeholder in `item13`, one
filled Item 8 block) so the two are compared like for like.

### 4.3 Enforcement ("you can't check conflicting boxes")

On every change, build the candidate state, apply what the selection implies,
run `ddHard`; if anything is violated, **put the control back** and show the
rule.

- Implied on ticking: 10c -> 10b ticked; 11h -> 10a ticked; 10f -> Items 14 and
  15 Yes; 10e1 -> Item 15 Yes; 11i / 11j -> Item 14 Yes. Say what was set and
  why. (11h -> 10a and 10e1 -> 15 are extensions: the tool reports those two as
  errors rather than setting them.)
- Refused: any tick, untick or dropdown change that leaves a hard rule broken -
  11a with 11b/c/d/h/i/k in either order, unticking 10b under 10c, Item 14 back
  to No under 10f, 1b to a level under 11a, 1b above 1a, and so on.
- After each change, grey the boxes that could not be ticked now (the tool's
  `dis`), but leave them clickable so the refusal message explains.

This is stricter than the tool in one direction: the tool greys 11b... only
after 11a/11b is ticked and otherwise lets the pair happen and reports
"PROHIBITED combination"; the guide refuses both orders. That is what the owner
asked for; say so in the guide's notes.

### 4.4 Checks to build in (run on every build, write the PDF only if they pass)

Read the script back out of the saved bytes and run it in `vm` with a fake
Acrobat (`getField` over the PDF's real field names and defaults, `display`,
`color`).

1. **Box rules**: a few thousand random states. Tool side: set the DOM and `S`
   (`w.eval('S')`), call `w.buildPanel()` directly - **not** `run()`, which
   calls `b13SelectionSync()` and writes sections into Item 13 - then filter
   `DD254_ERRORS` / `DD254_WARNS` to the rule families in 3.1. Must equal
   `ddHard` / `ddStated`.
2. **Advisors**: random states including every advisor input. Tool side:
   `w.buildAccessAdvisor()` / `w.buildItem11Advisor()` then the two
   `DD254_*_ADVISORIES` arrays. Must deep-equal the PDF script's findings.
3. **Enforcement**: long random click sequences through the PDF's handlers;
   after every step the tool must report no hard-rule error for the resulting
   state. Plus named cases (11a then 11b refused; 10c ticks 10b; unticking 10b
   refused; 10f forces 14/15; and so on).
4. **Visibility**: for each box, the advisor inputs the tool shows when it is
   ticked equal the fields the PDF shows.
5. Structure: every checkbox has its action, every dropdown its validate
   action, every panel exists.

### 4.5 Acrobat mechanics

- Checkboxes: mouse-up action on the widget (`/A`), e.g. `ddClick(this,'11a')`.
  The value has already toggled when it runs; refuse by setting it back.
- Dropdowns: combo boxes with commit-on-selection (flag bit 27) and a field
  validate action (`/AA /V`), e.g. `ddPick(this,event,'sfg1b')`. The new value
  is `event.value`, the field still holds the old one; refuse with
  `event.rc=false`. Make export value and display text the same string and map
  display -> code in the script, so it does not matter which one Acrobat hands
  over. Avoid radio groups (pdf-lib names their states by index) - use a
  No/Yes dropdown for Items 14 and 15.
- Setting a field from script can fire its own validate; guard handlers with a
  busy flag.
- Hide an advisor question whose box is not ticked with
  `field.display=display.hidden`.
- Read-only multi-line panels do not scroll. Wrap text in the script with a
  Helvetica width table generated from the embedded font, and page it with
  Previous / Next buttons and a "part 1 of 3" field. Be conservative on line
  height (assume 1.25 x size).
- ES5 at most in the embedded script.

### 4.6 Proposed pages

1. Cover.
2. Blocks 10 and 11: Item 1a, 1b, 14, 15 dropdowns; 12 + 13 checkboxes with
   labels and hover tool tips; 10k/11m specify; 18d; one large "Cross-check and
   guidance" panel (what just happened, what the selection requires, which
   boxes cannot be ticked now, and the full entry for the box just clicked).
3. Access Eligibility Advisor: snapshot, level per ticked category, category
   questions, CUI fields; a panel of finding titles.
4. Access Eligibility Advisor findings in full (label, title, text, authority).
5. Item 11 Performance Advisor: thirteen questions and findings in full.
6. Printed parts: boxes one by one; what Items 13, 14 and 15 must say; the
   cross-check rules; DCSA's authority (from `reference_authority.json`, with
   its AI-generated notice); what each advisor asks for, box by box (run the
   tool's advisors with one box ticked and nothing answered, and list the
   findings common to every Block 10 box once).

### 4.7 Version 2 as built (2026-11-16)

Built to 4.1-4.6 from v2.20.1 (build 062dfcf9). 24 pages: cover; page 2 the
boxes; pages 3-4 the Access Eligibility Advisor and its findings in full; page
5 the Item 11 Performance Advisor; then Parts 1-5 printed (boxes; Items 13, 14
and 15; DCSA's authority; the cross-check rules; what the advisors ask for,
box by box). 146 fields. Where it departs from, or adds to, the design:

- **Rules are two tables in the script**, `ddH` (the fourteen refusing rules)
  and `ddQ` (sixteen stated requirements), each a test and the tool's message.
  Part 4 is printed from those tables, so the printed rules are the enforced
  ones.
- **"Item 1a / 1b is required" are stated requirements**, because the tool
  reports them and they depend on the selection fields.
- **Comparing with the tool excludes, it does not select.** Whatever the tool
  reports for a form with nothing on it, less what the guide accounts for, is
  the set of unrelated findings (Items 3, 6, 9, 12). Everything else the tool
  reports must be matched exactly, so a new cross-check rule in the tool fails
  the build instead of passing unnoticed.
- **Two Item 13 set-ups on the tool side.** Box rules are compared with the
  tool's Item 13 empty, so its 11a note and its per-box narrative warnings
  fire; the advisors are compared with the stand-in text in it. Separate named
  cases prove the stand-in does its job (the 11c/11d explanation is asked for;
  answering the 11a and 11m questions clears their findings), because giving
  the tool the same stand-in proves nothing about that.
- **Which questions show is decided by the tool's own code.** The advisors set
  `style.display` on the stand-in's rows and groups exactly as they do in the
  tool; the script reads that to show or hide fields. A hidden question is a
  dropdown plus a read-only label field (`lbl_<id>`), because static page text
  cannot be hidden.
- **Additions**: a `?` button beside each box shows its guidance without
  ticking it; **Start again** clears everything; a refusal also raises an
  Acrobat alert; the panel lists what the rules are holding in place (10b
  under 10c, Item 14 under 10f, ...) and which boxes cannot be ticked now;
  opening a copy saved with a forbidden selection clears it.
- **Paging keeps a finding whole**: panels are split at blank lines, and a
  block moves to the next part rather than being cut, unless it is longer than
  the panel.
- **An engine without the newer built-ins.** One in five states and one in
  four click sequences run in a context where `Array.from`, `trim`, `forEach`,
  `filter`, `some`, `indexOf` and `map` have been deleted, to prove the
  script's own stand-ins for them.
- **The build is reproducible**: no dates are written, and two runs gave the
  same SHA-256.
- **Dropped from version 1**: the caveat questionnaire, its reasons and
  wording, and the list of the tool's general advisories that was printed
  beside it.

Proved on the build that wrote the file: 2500 random states (box rules, both
advisors' findings, visible questions); 4400 clicks and changes through the
handlers with 651 refusals, each judged by the tool; all 72 findings the
advisors word as fixed titles came up; named cases; the tool's own
`tgl11` / `check10c` / `check10f` behaviour. Eight deliberate breakages of the
generator (a rule's wording, a rule's test, no refusal on a dropdown, nothing
hidden, a refused box not put back, a missing implication, two bad Item 13
stand-ins) were each caught. The script extracted from the written PDF parses
as strict ES5 and ES3 with acorn 8.19 from another checkout - a one-off, not
part of the build, because no parser is installed here. A reduced run against
the owner's uncommitted v2.21.0 (Tool 2.171) working copy passed.

**Not proved, and it cannot be here**: everything in the last bullet of
section 6. The first thing to do with the owner's Acrobat verdict is to fix
whatever Adobe does differently from the stand-in in `check()`.

### 4.8 After the owner's first look (2026-11-16)

Requests 7 and 8 in section 1. What was built:

- **Blocking.** A box that cannot be ticked now is grey, **read-only**, and
  its tool tip (`userName`) reads `Blocked. <rule>`; when it is unblocked it
  gets its own tool tip back. The panel lists them under "BLOCKED NOW". So a
  conflicting tick can no longer be made and then refused; `ddClick` still
  refuses one as a backstop. What is still refused after the fact: unticking a
  box another depends on (10b under 10c, 10a under 11h), and a change to Item
  1a, 1b, 14 or 15 against a rule - a dropdown's options are not blocked off
  one by one. Offered to the owner, not built: narrowing those dropdowns to
  the options the rules allow (`setItems`), which cannot be tried without
  Acrobat.
- **Request 8, as reproduced.** CNWDI (and the other categories) ticked, every
  level Secret: with Item 1a blank the advisor reports no contradiction, here
  or in the tool, because it compares a level with Item 1a only when Item 1a
  is set; the only signal was "Item 1a: FCL level is required" on page 2. With
  Item 1a at Confidential it reports eight contradictions, which the first
  build showed only in the findings panel. The owner then confirmed: "1a was
  set to confidential" - the second case. Replayed through the script in the
  current PDF, that sequence raises a warning when 10c is ticked and again as
  each level is set to Secret.
- **Warnings.** When a change makes either advisor start reporting a POTENTIAL
  CONTRADICTION, the guide raises an alert naming it (title, text, authority;
  the first three in full, the rest by title) and saying it is advisory and
  the tool does not block it. A contradiction already being reported is not
  announced again. This is the guide's addition: the tool has no pop-up.
- **Item 1a said out loud.** The advisor panels begin with the values they
  read from page 2. With a Block 10 box ticked and Item 1a blank they say that
  no level can be compared with it, and the first time a category level is
  recorded in that state an alert says so (once, until Item 1a is set).
- **Paging.** A block now moves to the next part only if it fits in a part of
  its own; a longer one carries on. The check also fails a part left short
  when the next block would have fitted.

The stand-in for Acrobat honours read-only boxes (a click on one does
nothing), and every handler step now also checks the alerts: none without
cause, one per refusal, a warning for each new contradiction. Eight more
deliberate breakages were caught (no blocking, no tool tip, no warning, no
Item 1a nudge, repeated warnings, no Item 1a line, plus two repeats from 4.7).

If the owner expected a warning that the tool's own advisor does not give
(for instance, a level recorded with Item 1a blank counted as a contradiction),
that is advisor logic, and it belongs in the tool on `main` - the guide lifts
the advisors, it does not extend them.

### 4.9 The rest of the logic: nothing that may not stand can be selected (2026-11-16)

Requests 9 and 10 in section 1. **This goes further than the tool on
purpose**: the tool's advisors never block; the owner chose to have the guide
block what they call a potential contradiction.

- **One test for every change.** `ddWhy(state)` gives the cross-check rules a
  state breaks (`ddHard`) or, when it breaks none, what either advisor calls
  a POTENTIAL CONTRADICTION in it (`ddConfl`: the lifted advisors run on the
  state, findings of kind `conflict`, each worded
  `Advisor - <title>: <text> Authority: <source>`). Empty means the state may
  stand. The guide never holds a state that may not: opening on one clears it.
- **Everything is tried in advance** (`ddScan`, on every refresh): each
  unticked box as if ticked (with what ticking sets), each ticked box as if
  unticked, and each other choice of every dropdown that is showing. A box
  that may not be changed is grey and read-only, its tool tip beginning
  `Blocked.` (cannot be ticked) or `Locked:` (cannot be unticked) and giving
  the reason in full. A dropdown is given only the choices that may be made
  (`setItems`, then its value put back, because setting a list moves the
  selection). The page-2 panel lists LOCKED NOW, BLOCKED NOW and NOT OFFERED
  NOW with short reasons; `?` on a blocked box gives the reason in full; the
  advisor pages list their own NOT OFFERED NOW in full.
- **Backstop.** The handlers still refuse a change that may not stand, with
  one alert giving the reason: for a viewer that will not shorten a list or
  lets a read-only box be clicked, and for text fields, which cannot be
  blocked ahead (emptying the 11m specify field while 11m is ticked).
- **A dropdown is not touched during its own change.** Acrobat is validating
  it then. It does not need to be: what a dropdown offers does not depend on
  its own value.
- **A saved copy keeps its lists**, so on opening every showing dropdown's
  list is set afresh rather than assumed whole.
- **Gone**: the contradiction warning of 4.8 (a contradiction cannot be
  selected any more). Kept: the once-only notice that Item 1a is blank while
  a category level is recorded.
- **Part 4** now prints the contradictions by title, read out of the tool's
  source; the build fails if the tool words one in a way that list would
  miss. The advisors' summary line reads "Advisory only in the tool, where it
  never blocks. This guide blocks a potential contradiction before it can be
  selected."

What follows from the tool's own findings, each a named case in `check()`:
11b, 11c, 11d and 11h are blocked until Item 1b holds a level; 11l until 10j
and one of 11a-11d are ticked (and then locks them); 11m until its specify
field is filled in; a category level above Item 1a is not offered, and Item
1a then does not offer less; CNWDI is blocked under a Confidential Item 1a
(the owner's case from request 8). Two snapshot answers, "Foreign contractor
/ government" and "NATO activity", are never offered in any selection: the
advisor calls either one a contradiction outright ("Check whether DD Form 254
is the correct instrument"). The build prints the choices never offered so
that a new one does not appear unnoticed. An exemption, if the owner wants
one, belongs in `ddConfl`.

How it is proved (`check()`, section 3 of it): the tool is the judge of every
step - `toolWhy(candidate)` is the tool's blocking errors or, with none, its
advisors' contradictions. A step it objects to must have been blocked (reason
in the tool tip and on the page) or refused (one alert, reason given); a step
it allows must go through. After every step the pages are compared with the
script's own test, and once in each sequence with the tool's, box by box and
choice by choice. Each sequence ends by unticking everything, to show there
is no dead end. One sequence in four runs in a stand-in viewer whose
`setItems` throws. Random states also compare `ddConfl` with the tool's
contradictions directly, and one advisor at a time with both together (the
scan runs only the advisor a question belongs to).

Cost: a click is 5-8 ms in an interpreter-only Node (`node --jitless`), about
a hundred advisor runs. Acrobat's engine is slower by an unknown factor; if a
click drags there, the first thing to cut is the scan of dropdowns on pages
the person is not looking at.

In Acrobat: the owner tried this build and answered "Works in Acrobat" to
whether its blocking works. They did not remark on speed.

Rebuilt from v2.21.0 (Tool 2.171, build 7c7feadb) after the rebase of
2026-11-16: no change to the generator was needed, and the full checks pass
with the same counts. Section 3's line numbers are still those of v2.20.1.

Rebuilt again from v3.0.2 (Tool 2.183, build 77f30ca3) after the rebase of
2026-12-07, across the v3 redesign of the tool's interface: again no change
to the generator, the full checks pass with the same counts, and the script
in the PDF is byte for byte the one in the v2.21.0 build (25 pages, 251,270
bytes, SHA-256 7ad4971d...70db6c). Only the version line on each page and
the build line on page 25 differ. The line numbers in section 3 are now two
major versions old: find the advisors and rules by name, not by line. The
owner opened this build and said "Works in Acrobat" (2026-12-08).

Rebuilt from v3.2.0 (Tool 2.185, build 36dbb5b5) after the rebase of
2026-12-08. This time the check needed a change, though the PDF did not:
from v3.1.0 the tool watches its own page with MutationObservers, whose
records are handed over only when the running script lets go. The check's
loops never let go, so each `buildPanel()` left about 500 KB waiting and the
full run ran Node out of its 4 GB heap. `check()` now pauses on a resolved
promise once per random state and once per sequence step (`breathe`); no
timer of the tool runs in that pause, and the full run passes on the default
heap with exactly the same counts as before (25 pages, 251,257 bytes,
SHA-256 dfd225e8...cf0a06, script byte for byte the one the owner tested).
The full run takes about five minutes now.

## 5. Traps already hit

- pdf-lib lives in the page's realm: arrays handed to it must be
  `w.Array.of(...)` / `w.Array.from(...)`; `drawLine` start/end objects fail
  the same check, so rules are hairline rectangles; bytes must be a page-realm
  `Uint8Array`.
- Standard fonts are Windows-1252 only: `ansi()` in the generator maps arrows
  and the like.
- Bash heredocs collapse backslashes. Write scripts with the Write tool.
- `item13` is a `contenteditable` div, not a textarea. The tool gives it its
  own `value` getter and setter, so `.value` reads and writes its text.
- This pdf-lib has no `enableSelectCommit()`: set the flag with
  `acroField.setFlagTo(AcroChoiceFlags.CommitOnSelChange,true)`.
- When screening the script for syntax Acrobat lacks, empty the strings rather
  than removing them: `['a','b']` with its strings removed reads as a trailing
  comma.
- The rule catalog's extractor imports `01_TOOL/rebuild_kit/split.py`, so the
  generator cannot run from a folder that holds only the tool and `02_DOCS`.
- GateGuard also stops a shell command it reads as destructive (`rm -rf`, even
  of a scratch folder) and asks for the same kind of statement.
- The repository has GateGuard hooks: the first shell command of a session
  wants the request stated in a sentence plus what the command produces; the
  first write of a new file wants its callers, that no existing file does the
  job, any data shape, and the instruction quoted.

## 6. Boundaries

- The owner is changing `01_TOOL/dd254.htm` on `main` at the same time. **Do
  not edit the tool, the regression suite, or release files on this branch.**
  The generator only reads the tool; rebase onto `main` and rebuild to pick up
  tool changes.
- Do not push, merge to `main`, tag, or publish without the owner saying so.
  The repository is public once pushed.
- Not yet decided, ask the owner when there is a version to show: whether the
  guide ships with releases (it would need adding to the release workflow, the
  manifest and the gates); who the audience is (assumed: their own preparers).
  Decided 2026-11-16: the caveat questionnaire stays out ("ignore the caveat
  questionnaire").
- Anything taken from the approved DCSA library keeps its AI-generated notice
  and its release id.
- No personal information, case detail, credentials or classified information
  in the repository or in `HANDOFF.md`.
- What cannot be proved without Adobe: button presses, hover tool tips, a
  dropdown's list shortening, a refused choice snapping back, hidden fields,
  speed. The owner has to open the file in Acrobat or Reader; send it to them
  and ask. They have confirmed the second build's blocked boxes and alerts,
  and the third build's blocking.
