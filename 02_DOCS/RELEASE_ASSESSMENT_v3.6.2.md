# DD254 Interactive v3.6.2 - The dark-theme banner, and the v3.6.1 SAP corrections

30 December 2026. Internal Tool v2.198. Single HTML file; existing browser storage.

v3.6.1 was finished and tested but not published on its own. This release carries
it unchanged, so its [assessment](RELEASE_ASSESSMENT_v3.6.1.md) applies here too.
It corrects four SAP rules that said more than the authority they cite. The one to
know about: 10f with Item 15 at No is now a warning, no longer an error.

## Change and user benefit

| Change | Benefit | Safeguard |
| --- | --- | --- |
| The banner on a new DD-254 starts white on dark green in the dark theme, not white on light green | The marking can be read as soon as the form opens | The same dark green the banner already used once a marking was chosen; the light theme and the CUI banner are unchanged |

## Why

The fault was found while checking v3.6.0 and is listed under Limits in its
assessment. A new DD-254 has nothing saved in it, so the code that colors the
banner has not run when it first opens and the page's own style shows. That
style followed the theme, and the dark theme's green is light: 1.82 to 1 under
white text, where 4.5 to 1 is required. It is now 7.61 to 1. The owner, 30
December 2026: "yes, fix the dark theme banner on a new branch", then "put it on
v3.6.1 and release".

## Verification

- **1,936 assertions, 0 failures** on the stamped build. Section 192 is new. Both
  of its tests fail on the build as it was before the fix.
- In Chrome, a DD-254 was created with the dialog in both themes, on the old
  build and the new one, and read when new, when marked CUI and when marked
  back. The old build fails only when new and dark; the new build never does.
- The axe-core rules for WCAG 2.0 and 2.1 A and AA were run in Chrome on that
  screen, in both themes. The contrast fault is gone and nothing else was found.
- The build differs from v3.6.1 in one style rule and the version strings.
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.

## Limits

- The limits listed for [v3.6.1](RELEASE_ASSESSMENT_v3.6.1.md) still apply.
- Still open from [v3.6.0](RELEASE_ASSESSMENT_v3.6.0.md): the count of DD-254s
  issued for a requester rises only on bulk issuance, a cancelled Revision's
  number can be used again, and two To and CC labels are less exact than the
  manual.
