# HANDOFF — dd254-interactive-source

Last updated: 2026-12-30 by Maintainer

**Being released: v3.6.0 (Tool 2.196), branch `feature/several-task-orders`.**
One DD-254 for several task orders, named in Item 13; the batch check is the
second check. Owner, 29 December 2026: "I don't want the copy to spawn, I want
the text up here in Block 13", so an Issued DD-254 is added to in place, never
revised for this. Further orders are in the new field `iEffortMore`; everything
reads them through `ordList`. Owner, 30 December 2026: "make the three fixes,
then merge and cut the release": a batch hold reaches open Revisions and Finals
(`dashBatchHeldIn`), Select clears earlier ticks, and a ticked distribution row
must say who (`dashDistBlank`). Suite 1927/0, sections 189 and 190 are new.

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

Release notes for v3.5.2 and earlier: HANDOFF-archive.md.
Owner's-call items they record are also listed under Limits in each release assessment in `02_DOCS/`.

## Current State

Note for whoever edits this file next: the Bash heredoc path collapses
backslashes, so a JS escape written through one (
, —) arrives as a real
newline or character and breaks the script it lands in. Build them from
chr(92), or use the editor directly. It cost two broken builds this session.

Notes for editing the tests and the smoke harness: HANDOFF-archive.md, "Moved 2026-12-24".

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

0. Dark theme: the form's classification banner is white on light green (1.82
   to 1); also in v3.5.3. And four tool defects found while reviewing the manual, listed under Limits in
   `02_DOCS/RELEASE_ASSESSMENT_v3.6.0.md`. The owner has not yet said which to
   take. The manual describes today's behavior, so change it too.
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

Older entries: HANDOFF-archive.md.
