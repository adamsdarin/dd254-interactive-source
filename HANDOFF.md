# HANDOFF — dd254-interactive-source

Last updated: 2026-12-29 by Maintainer

**Unreleased, branch `docs/manual-walkthrough-and-repositories`:** manual only.
New 2.6 to 2.8 (repositories, what each feeds, set-up order, the process) and
3.19 (batches); library count and section references corrected. The published
v3.5.2 manual is unchanged; these go out with the next release.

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

Release notes for v3.5.1 and earlier: HANDOFF-archive.md, "Moved 2026-12-24".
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
