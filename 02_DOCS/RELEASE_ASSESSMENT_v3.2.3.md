# DD254 Interactive v3.2.3 - A closed template library is no longer written back over later additions

12 December 2026. Internal Tool v2.188. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| The editor discards its copy of a closed library when anything else writes that library | Entries added to a library after it was closed are no longer deleted when another library is opened | A library on screen, or holding an unsaved edit, is saved exactly as before |
| The template book is covered by the same change | Opening the template book can no longer remove entries from a library | It still includes what is on screen in the editor |

Nothing else changes: the DD-254 form, its rules, every export and every
stored field are those of v3.2.2.

## Why

**The defect.** The template editor keeps its working copy of a library after
**Done**. Four places in the code saved that copy again without asking
whether it was still current. Two of them can be reached with the editor
closed: opening a different library, and opening the template book. (The
other two, **Export (.csv)** and **Export (.json)**, are offered only inside
the open editor, where the copy is fresh.) If the library had gained entries
in between from outside the editor, the old copy went back over them and
they were gone, with no message.

**How a preparer would meet it.** Open the Performance / Sub-contractor
library and close it. Work on a DD-254 with a new performance location and
return to the dashboard, which keeps that location in the library. Open any
other library, or the template book. The new location is no longer in Performance / Sub-contractor,
in memory or in the browser database. Entries brought in by a Full Backup
restore or a colleague pack are written the same way and were exposed to the
same loss. Nothing on a DD-254 itself was affected: only library entries.

**How it was found.** A browser smoke test failed once on GitHub during the
v3.2.1 release. The cause there was the test script, but tracing it showed
the editor's unconditional save, and the four steps above reproduced the loss
in Chrome on v3.2.1. The same code was in v3.2.2.

**The fix.** Every library write goes through one function, `tplSave`. It
now checks whether the write comes from outside the editor and is for the
library the editor still holds a copy of. If so, and the editor is closed
with nothing unsaved, the copy is discarded, so nothing can save it again.
The four places that save the copy are unchanged.

**A narrower fix was tried first and dropped.** Saving the copy only when
the editor had marked it as edited passed the new tests but failed an
existing one. Several editor buttons (removing a program from a security
manager, for one) change the copy without marking it; they rely on the
unconditional save on the way out. That fix would have stopped saving them
when the library was switched or exported.

## Verification

- **1822 assertions, 0 failures**: 6 new in section 182. Three of the six
  fail on v3.2.2; the other three hold what must not change (an edit on
  screen, a button change never marked as an edit, the copy kept while the
  library is open). No older test was changed.
- The four steps were driven in Chrome on the v3.2.3 build: the location
  added after closing the library is still there after another library is
  opened, in memory and in the browser database.
- **axe-core 4.10 in headless Chrome**, WCAG 2.0/2.1 A and AA, on the demo:
  the same 40 states as v3.2.2; 0 WCAG violations.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib
  is the unmodified upstream release; both builds pass the native-browser
  smoke test.

## Limits

- Entries already lost under an earlier version are not brought back. A
  Full Backup taken before the loss still holds them.
- Not covered by this fix: if something else adds to a library while that
  library is open on screen in the editor, or while the editor holds an
  edit it could not save, the editor's copy is kept and the next save still
  writes it. No way to reach the first from the screens was found, since
  adding from a form or restoring happens with the editor closed, but it
  has not been ruled out.
- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
