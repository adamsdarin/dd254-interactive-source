# DD254 Interactive v3.5.3 - The manual explains the process and the repositories

29 December 2026. Internal Tool v2.195. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| The manual says what each of the ten repositories is for and what it feeds (2.6) | A new user can see which list to correct when a form fills in wrongly | Traced in the shipped build, link by link |
| It gives an order to set the repositories up (2.7) | Offices and officials exist before the entries that link to them | Setting up first is optional; the forms can fill the lists |
| It follows one DD-254 from request to closed contract (2.8) | One place to learn the process, with the section to read at each step | Says the tool does not decide the security requirements |
| It explains batches and the batch check (3.19) | The steps were only in the change notes | Says the check is a prompt, not a decision |
| It has a new design: linked contents, an index, a repository map, a numbered process | A section is one click from the contents or the index | Same words in either font; every page was rendered and read |
| Statements that did not match the tool or the form instructions are corrected | A user is not surprised by who is copied, what a batch hold covers or what a template overwrites | Each correction checked in the shipped build or the source it cites |

## Why

The owner, 29 December 2026, asked that the manual have a section on how to
walk through the process, what the repositories are for and what they feed. It
had none. Checking it against the build also found that it counted nine
repositories, left out Requesters, did not say that Requesters has no
spreadsheet export and is not in a shared template file, and had three wrong
section references. All are corrected.

The owner then asked for a critical review of the manual and a design that
matches their DD-254 presentation. Each finding was tested against the build,
and those about the form against the DD Form 254 Instructions (April 2018) and
32 CFR 117.17, before the text changed.

## Verification

- The official build and the demo each differ from v3.5.2 in three bytes: the
  title, `TOOL_VERSION` and `RELEASE_VERSION`. No behavior changed.
- **1896 assertions, 0 failures** on the stamped build.
- Every control the manual names in bold was searched for in the build. All
  pages were rendered and read; the manual is 73 pages.
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.
- The axe-core run recorded for v3.5.2 was not repeated, because the interface
  is the same.

## Limits

- The review found places where the tool itself could be clearer or stricter.
  This release changes only the manual, so it describes what the tool does
  today: a batch hold does not reach a Revision; **Select** keeps cards already
  ticked; the count of DD-254s issued for a requester rises only on bulk
  issuance; an Item 15 of No with 10f ticked is always an error; a distribution
  row can be recorded with no address; a cancelled Revision's number can come up
  again; and two labels describe the e-mail lines less exactly than the manual.
- The manual embeds Bahnschrift, which ships with Windows. Built elsewhere, it
  uses the standard PDF fonts and the page breaks can differ.
- Because the version number changes, the tool recounts every draft's errors
  and warnings once, the first time it loads, as after any update.
- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
