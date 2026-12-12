# DD254 Interactive v3.3.0 - Item 1a / 1b template variants, colour-coded, picked at creation

12 December 2026. Internal Tool v2.189. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| A DD-254 template or Contract Type can be kept once per Item 1a / Item 1b pair | One contract's Confidential, Secret and Top Secret versions live side by side instead of under different names | Item 1b is never above Item 1a; a pair the contract already has is refused |
| Items 1a and 1b on Create DD-254 Workspace pick the variant | The right version is applied when the DD-254 is made, not found and swapped afterwards | No variant for the pair: the plain template is used and the dialog says so; no plain template: nothing is applied |
| Variants are coloured by Item 1a level (cover-sheet colours) | The level is visible at a glance in the library and the picker | Colour is never the only signal: the pair is written beside it |
| Make variant copies a template for another pair | Only what differs between levels has to be written | The copy is a new template with a new id; the original is untouched |
| A variant fills Items 1a and 1b only where empty | What the preparer entered stands | Never writes an Item 1b above the form's Item 1a |
| Revision chains, duplicate checks, spreadsheet and pack import are per pair | Variants of one contract are not merged, superseded or flagged as duplicates | Plain templates key exactly as before |

## Why

The owner asked, on 12 December 2026, for each contract's templates to come in
iterations by classification and safeguarding (Confidential with no
safeguarding, Secret with Secret safeguarding, and so on), colour-coded by
level, and picked from Items 1a and 1b on the screen where a solicitation or
original is started. The owner's answers to the design questions:

- Colours follow the classified cover sheets: Confidential blue (SF 705),
  Secret red (SF 704), Top Secret orange (SF 703). The plain template is
  uncoloured.
- Every valid pair (Item 1b not above Item 1a), nine in all. None and N/A are
  one "no safeguarding" variant.
- No variant for the pair: use the plain template and say so; none at all:
  select nothing.
- New variants are copied from an existing template.
- Item 1a sets the colour; Item 1b is shown as a tag.
- A variant fills the form's Items 1a and 1b only if empty.
- Items 1a and 1b are optional on the create screen.

**What had to change besides the screens.** Templates were already filed by
contract number (and Contract Types by name), and four mechanisms assumed one
template per contract: the revision chain (a later template superseded an
earlier one), the duplicate check, spreadsheet merge and pack import (matched
by name), and the Contract Type a DD-254 records (by name). Left alone, a
contract's Secret variant would have been read as a revision of its
Confidential one, flagged as a duplicate, or merged over it on import. Each now
keys on the pair as well. A template without an Item 1a level keys exactly as
before, so existing libraries read the same.

**Template level was already there.** Since v2.14.0 a template has carried an
Item 1a level, used to work out which templates fit the DD-254 on screen. This
release adds Item 1b beside it and treats the pair as the variant. A template
saved before has no Item 1b and is read as fitting any Item 1b.

## Behaviour changes a preparer may notice

- A contract with templates at more than one Item 1a level, created without
  Items 1a and 1b, now gets its plain template and a note that variants exist.
  Before, those templates sat in one revision chain and the latest was offered.
- The Contract Types editor and the DD-254 templates editor show an Item 1b
  list on each row and a Make variant button.
- The template spreadsheets have two more columns. A spreadsheet from an
  earlier version still imports: missing columns read as blank.

## Verification

- **1839 assertions, 0 failures**: 17 new in section 183. Run against v3.2.3,
  section 183 fails or throws at every test it reaches, so it tests the new
  behaviour and not something already true. No older test was changed.
- Driven in the browser on the working build: the create dialog with Items 1a
  and 1b, the coloured list (plain first, then Confidential, Secret, Top
  Secret), the Secret / Secret variant picked automatically with its message;
  the Contract Types editor with coloured rows, Item 1b lists, tags and Make
  variant; light and dark themes; no console errors.
- The demo seeds two variants of one demo contract (N00178-25-D-2204, Secret /
  Secret and Top Secret / Top Secret) and gives the demo Contract Types the
  pair their names state, so the colours show on first open.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib
  is the unmodified upstream release; both builds pass the native-browser
  smoke test.

## Limits

- **Save this language template** and **Capture from form** record the
  form's Item 1a level, as before, and not its Item 1b. A template saved from
  a form fits any Item 1b until Item 1b is set on its row. Whether they should
  record Item 1b is an open question for the owner.
- Colour is applied in the two library editors, the template list in the
  create and copy dialogs, and the template panel. The dashboard cards are not
  coloured.
- No axe-core sweep was run for this release, and the contrast of text on the
  new tints has not been measured. The level is always written out beside the
  colour, so nothing depends on seeing it.
- No screen-reader test (NVDA, JAWS, VoiceOver) and no VPAT/ACR, as before.
