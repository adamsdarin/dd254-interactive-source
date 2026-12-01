# DD254 Interactive v2.26.0 - the template list by contract; a copy starts without the order or 18f

1 December 2026. Internal Tool v2.178. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| The DD-254 template list in the create and copy dialogs is grouped by prime contract, the typed contract first | The right template is found by looking under its contract, not by reading every name | The automatic match is unchanged and still pre-selected |
| Orders that follow the prime are nested under the prime's DD-254 and say "follows prime contract, uses this DD-254" | Nobody has to remember which prime an order runs under, or which template covers it | Choosing one applies the prime's current template; the status line names it |
| Orders with their own DD-254 are listed under their own sub-heading with their own version | An order's own DD-254 is not mistaken for the prime's | An own-coverage order with no template is shown and cannot be chosen |
| Superseded revisions are not listed | The current revision is the only one offered | They stay in the repository as the record of what earlier DD-254s were built from |
| A filter box, keyboard operation and a spoken name on every line | A library of hundreds stays usable; no mouse needed | Enter and Esc inside the list do not submit or close the dialog |
| A copy starts with no task order | The original's order number is not issued on another order's DD-254 | The dialog says the order is not copied; "Same contract" still restores it in one press |
| A copy starts with Item 18f unticked and empty | An "also send to" address written for the original does not ride along | A template that names an 18f addressee supplies its own; 18a to 18e are kept; a Revision keeps its 18f |

## Why

**The owner's request, 1 December 2026.** "I don't like how they're
structured ... Is there a better way to organize that so that way when a user
is looking at it, it's all just racked and stacked appropriately, so it's
easier to navigate?" He approved the draft with two changes: an order that
follows its prime says "follows prime contract", and "I don't think we need to
list the original because it's been superseded. All we care about is what's
current."

**A list, because a select cannot show this.** A browser select has no
headings within headings, no tags and no indentation. The control is now a
button that opens a filter box and a listbox in the flow of the dialog, so
nothing floats or has to be positioned.

**One pass.** The old list worked out each template's revision chain once per
row, on every keystroke in the contract field. The model works every chain out
once.

**The copy report, same day.** "The task order number, if I copy a contract,
is being carried over, and 18F is also being carried over. If 18F is blank in a
template, those shouldn't carry over if I'm copying from an existing 254."
Three causes were found. The dialog pre-filled the original's order. A cleared
order box still left the old number on the copied form, because the shared
intake step writes an order only when one is given. And 18f had been kept on a
copy on purpose since v2.15.0, when it was made exempt from template
replacement so that a Revision would keep it; a template with a blank 18f
therefore never cleared it. A copy is not a revision: it now starts with
neither, and the supported-effort line in Item 13 and the "specific to the
order above" box follow the order the copy is given.

**Deliberately not changed.** The owner approved the first of three drafts.
The Contract Type list (draft two) and the picker above Item 13 and the card
type-ahead (draft three) are as they were.

## Verification

- **1697 assertions, 0 failures.** Fourteen are new: section 161 (nine, the
  list) and section 162 (five, the copy). Each was seen failing before its fix.
- Ten existing assertions were restated with the reason beside each, none
  deleted: the three section 152 helpers that drove the control as a plain
  select and the six tests whose picks or expected option texts they carried;
  "a Contract Type is watched the same way"; section 155's two closed-contract
  tests; and section 126's "the copy dialog arrives pre-filled", which
  asserted the order was pre-filled. The browser smoke's `tplChooserOk` was
  restated to drive the list in a real browser, keyboard included.
- The open list was photographed in headless Chrome with fictional data.
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.

## Limits

- The list shows what is recorded. An order appears as "follows prime
  contract" only when it is in the order repository with that coverage.
- A superseded revision cannot be chosen when a DD-254 is created or copied.
  It can still be applied from the picker above Item 13, which is unchanged.
- Two templates under one contract with no source type recorded are both
  listed; the tool does not guess which is current.
- Copies made before this version keep whatever they carried.
