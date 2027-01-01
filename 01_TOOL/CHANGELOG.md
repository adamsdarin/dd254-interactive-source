## v3.7.0 — 1 January 2027

Tool version 2.201. Import received DD 254 (PDF) and printed copies.

- **Added: Block 13 from a printed copy.** A DD-254 printed to PDF has lost its
  form data, and was refused. The tool now reads the text of its Block 13 and
  makes a template from that alone. The preview shows how the text begins and
  ends and says what was not read. Checkboxes and every other item are left for
  the preparer.
- A scan is still refused, and so is a printed copy marked above CUI, one whose
  Block 13 cannot be found, and one that does not say what its letters are. Text
  that is in the file but invisible on the page is not read.
- **Fixed: line breaks in an imported Block 13.** Breaks stored as carriage
  returns were kept as such, and paragraphs could run together on screen.

A digitally signed form keeps its form data and was already imported in full.

## v3.6.4 — 1 January 2027

Tool version 2.200. Two faults in Import received DD 254 (PDF).

- **Fixed: Items 1a and 1b came in as numbers.** The official form saves each
  level as its place in the drop-down list, so Secret / None was shown as
  2 / 4, and a blank pair as 0 / 0. They now read as levels, or as not marked.
  Templates imported earlier show the levels too.
- **Fixed: a fillable form was refused when its data was one block.** A PDF can
  hold its form data in parts or in one piece. The official form breaks the line
  inside its closing tag, which the one-piece reader did not expect.

The exported PDF has not changed. It writes the level as a word, and Acrobat
shows it.

## v3.6.3 — 1 January 2027

Tool version 2.199. Three faults listed as open in v3.6.2.

- **Fixed: a number that was sent is not used again.** A Revision that was
  issued and then cancelled gave its number to the next Revision, so two
  DD-254s could go out with the same number. It now keeps the number. A
  Revision counts as sent if it was ever issued or has a distribution recorded.
  One cancelled before it was sent still gives its number back.
- **Added: a warning when a cancelled Revision comes back.** If its number was
  given to another Revision in the meantime, the tool says so, and it cannot go
  straight from Cancelled to Issued.
- **Fixed: the requester count.** It rose only on bulk issuance. It now rises
  when a DD-254 is issued alone too, once for each DD-254, and only after the
  issue is saved. Bulk issuance had also counted one that failed to save, and
  one set back and issued again. DD-254s issued alone before this version are
  not added.
- **Corrected: what the tool says about To and CC.** The form's CC heading named
  CSOs, who are on To. The issuance windows said nobody was copied when people
  set on the DD-254 were. Settings left out the manager a template supplies, and
  said Block 18f without saying it must be ticked. Who gets the e-mail has not
  changed.

## v3.6.2 — 30 December 2026

Tool version 2.198. One fix to the dark theme. v3.6.1 was not published on its
own, so this release also brings the SAP corrections listed under it below.

- **Fixed: the classification banner on a new DD-254 in the dark theme.** The
  word UNCLASSIFIED, at the top and bottom of the form, was white on light
  green, too faint to read easily, until the marking was changed or a saved
  DD-254 was opened. It is now white on dark green from the start, as
  everywhere else. Only the color was wrong. The light theme is unchanged.

## v3.6.1 — 30 December 2026

Tool version 2.197. Four SAP rules said more than the authority they cite. Each
was read against the DD Form 254 Instructions (updated 11 July 2025) and DoDM
5205.07 (17 January 2025), and the addendum also against DoDI 5205.11
(12 September 2024). Each now says what the text says.

- **Corrected: Item 15 with 10f (SAP).** Item 15 at No was always an error. The
  instructions want Item 15 at Yes for a carve-out, and a note in Item 13 if
  DCSA keeps cognizance of the SAP (Item 10f(4) and (5)). It is now a warning
  that names both cases. SCI (10e(1)) still requires Item 15.
- **Corrected: collateral information in a SAP contract.** The rule to list it
  on the form or get PSM or PSO approval is for an acknowledged SAP (paragraph
  4.4.d). The box and the worksheet applied it to every SAP.
- **Corrected: the subcontractor's signature.** Paragraph 10.1.d says the
  subcontractor must sign. It does not say before any classified access. The
  advice to hold SAP access until you have the signature stays, now cited to
  paragraph 13.2.a.(4): a contractor nominee needs a valid and current DD Form
  254.
- **Corrected: the SAP addendum.** It is required (DoDM 5205.07 10.1.a.(1)) and
  lists the PIDs and the period of performance (10.1.c.(1)). Whether it must be
  classified is now shown as a conflict between two issuances: DoDM 5205.07
  10.1.c says a classified addendum *may* supplement an unclassified or CUI
  form, and DoDI 5205.11 5.5.b says a standardized classified addendum *will*
  detail all SAP protocols for each contract. The 10f box, the worksheet and
  the contracting officer's package say so and send the question to the PSM or
  PSO. The note that split acknowledged from unacknowledged SAPs is gone.
- **Changed: the built-in 10f wording for Item 13** follows the same two
  corrections. Wording already in a DD-254, or edited by the user, is not changed.
- **Rule catalog: the authority baseline is filled in.** Each of the six
  authorities now shows its current edition and where it was checked.

1934 assertions pass; both builds pass the native-browser smoke test.

## v3.6.0 — 30 December 2026

Tool version 2.196. One DD-254 can be for several task orders, and Item 13
names them all. The batch check becomes the second check.

- **New: several task orders on one DD-254.** **+ Add another task order**, in
  the create dialog, in the pencil and under Item 2 on the form, takes the type
  and number of each further order. The line at the top of Item 13 then reads
  "This is in support of the following efforts: Task Order 0007, Task Order
  0008 and BPA 0009." With one order it reads as it always has. Nothing is
  copied and no Revision is made.
- **New: the create dialog looks first.** When a DD-254 on the dashboard has the
  same prime contract and the same subcontract or solicitation number, the
  dialog offers to add the order to it, by the batch check's own rule. If that
  DD-254 is already Issued, the dialog says that adding changes the record of
  what was sent. If somebody else requested it, the dialog says who.
- **Changed: the batch check adds the orders it combines.** Cancelling a
  request used to leave its task order named nowhere on the DD-254 that was
  kept. The order now goes in Block 13 of that DD-254, unless you untick the
  box. For an Issued DD-254 the box starts unticked. A DD-254 that names
  several orders covers a request for any of them.
- **Changed: Item 2a with several orders.** It gives the contract number alone.
  The box that adds the order to Item 2a works with one order only.
- **Changed: everything that shows the order shows all of them:** the card, the
  name, search, the issuance e-mail fields {order} and {contract-order}, the
  export file name, the revision summary and the closed-contract check. A copy
  still starts with no order. A template does not replace a list of orders.
- **Fixed: Hold batch reaches Revisions and Finals.** It held only the request
  itself, so an open Revision after an Issued Original was missed, and a batch
  whose only open work was a Revision could not be held. Release and Unbatch
  follow it. A held request moved into another batch no longer makes that batch
  look held with a Release button that did nothing.
- **Fixed: Select ticks one batch and nothing else.** It added to whatever was
  ticked before, which could then be issued, moved or exported with the batch.
- **Fixed: a distribution row must say who.** A ticked row with no name or
  address was recorded as a distribution to nobody. Both issuance windows now
  stop, mark the row and issue nothing until it is filled in or unticked.
- **Fixed: the pencil updates Item 13.** Changing the task order with the
  pencil now rewrites the Item 13 line at once, not when the DD-254 is next
  opened.
- **Fixed: the hint beside Item 2.** It said the Item 13 line stays when the
  order goes in Item 2a. The line is left out.

## v3.5.3 — 29 December 2026

Tool version 2.195. The User Manual explains the whole process, what each
repository is for and what it feeds, and how to work with batches. It has a new
design, and a review against the tool and the DD Form 254 Instructions
corrected it. The tool itself is unchanged except for its version number.

- **New in the manual: the repositories (2.6 and 2.7).** What each of the ten
  is for, what it feeds on the form and in the other repositories, and the
  order to set them up.
- **New in the manual: the process, start to finish (2.8).** Eleven steps from
  the request to issuing and backing up, then what to do when a solicitation
  is awarded, the requirements change, the contract ends or the request is
  withdrawn.
- **New in the manual: working with batches (3.19).** Making, holding,
  releasing, issuing and breaking up a batch, and how the batch check decides
  that one DD-254 may cover several requests.
- **Changed: the manual's design.** Linked contents, an index of the dashboard
  and form sections, a map of the repositories and a numbered path through the
  process. Earlier release notes are at the back. Lists number from 1 in each
  section.
- **Corrected: who receives the issuance e-mail (3.13, 3.18, 4.13).** The
  requestor, the cognizant security office and a ticked Block 18f are on To. A
  manager supplied by a template is always on CC.
- **Corrected: batches.** A batch hold does not reach a Revision or Final, and
  **Select** adds to what is already ticked.
- **Corrected: the form.** When Item 2a may say Multiple Contracts; that Item
  12 routing is required; when Item 15 applies to SAP work; that signing 17h
  fills in the date in 17i; and that the GCA must also approve before 10e(1) or
  10f is subcontracted.
- **Corrected: templates.** What **Insert all of this template** overwrites, when
  a saved location is updated from a form, when Standard Language can return,
  and that a shared template file can hold contract details and contacts.
- **Corrected: Settings (2.5).** All 19 settings are listed, by the names the
  tool uses. Eight were missing.
- **Corrected: libraries.** The manual counted nine repositories and left out
  Requesters; there are ten. Requesters has no spreadsheet export and is not
  in a shared template file. Four section references pointed to the wrong
  place.

1896 assertions pass; both builds pass the native-browser smoke test.

## v3.5.2 — 22 December 2026

Tool version 2.194. The batch check finds task orders that run under the same
prime contract's DD-254.

- **Fixed: two task orders under one prime's DD-254 were not flagged.** v3.5.1
  matched requests only when their task order numbers were the same, so a
  batch of solicitations for orders 0007 and 0008 under one prime contract,
  on one solicitation number, drew no warning. The type of DD-254 was never
  the cause. Requests are now flagged when they share the prime contract
  (Item 2a) and the subcontract (2b) or solicitation (2c) number, and are
  either for the same task order or both run under the prime's DD-254.
- Different subcontract or solicitation numbers are still not flagged. A task
  order with its own DD-254, by its coverage on the template screen or by the
  box beside Item 2 on the form, is matched only with the same order. N/A in
  2b is not a shared number, so it still needs the same task order. A request
  for the prime contract itself now counts as the prime's DD-254, and is kept
  by default. A Final is left out of the check. The cancel reason says when
  an order runs under the prime's DD-254.

1896 assertions pass; both builds pass the native-browser smoke test.

## v3.5.1 — 21 December 2026

Tool version 2.193. The office chooses which contacts must be recorded before
issuing, and the batch check matches all three numbers.

- **New setting: Contacts required before issuing.** A DD-254 could not be
  issued, alone or in bulk, while any contact that applied to it had no
  address, the Item 8 FSO of a performance location included. The DD Form 254
  does not ask for that contact, and a government site may not have one. Now
  five boxes in Settings say which contacts stop an issue: the requestor, the
  Item 7 FSO, the Item 8 FSO, the cognizant security office and Block 18f.
  All start ticked except the Item 8 FSO. The stop message says where the
  setting is.
- A contact that is not required and has no address is named in the issuance
  window, does not stop the issue, and is written to the audit log
  (`issued-without-contact`). Every recorded address still goes on To. With
  the Item 7 FSO unticked, the form recommends that address instead of
  holding the DD-254 at Draft. Changes to the setting are logged, and it
  travels in a Full Backup.
- **Changed: the batch check matches all three numbers.** Requests in a batch
  are flagged only when they share the prime contract (Item 2a), the task
  order number, and the subcontract number (2b) or solicitation number (2c).
  In v3.5.0 a shared prime contract, with the order coverage recorded on the
  template screen, decided it. A request for the prime itself is no longer
  flagged with a task order under it, order coverage is no longer read, and
  a request with no task order number is never flagged. N/A in 2b on both
  counts as the same. An Issued DD-254 outside the batch counts on the same
  terms. The batch header now reads "N sets of requests may need only one
  DD-254".

1891 assertions pass; both builds pass the native-browser smoke test.

## v3.5.0 — 18 December 2026

Tool version 2.192. The batch check, one DD-254 per prime contract, and a
stop on an old action date.

- **New: the batch check.** When requests are batched, they are grouped by
  prime contract (Item 2a, in any case and with spaces at either end
  ignored). A request for the prime itself, and every task order that runs
  under the prime's DD-254 or whose coverage was never recorded, could be
  covered by one DD-254. Two or more of them in a batch, or any of them
  when the prime already has an Issued DD-254 elsewhere on the dashboard,
  opens a dialog listing them. Choose the one to keep; the others are
  ticked to be cancelled. **Cancel the ticked requests** marks them
  Cancelled with the reason "covered by ..., the DD-254 for prime contract
  ..." on the card and in the audit log; **Leave them** changes nothing. A
  task order set to have its own DD-254 is listed as needing its own and is
  never flagged; an Issued request is never offered for cancelling. Until
  it is resolved the batch header shows "1 prime contract may need only one
  DD-254", which opens the dialog again.
- **New: a DD-254 cannot go out with an earlier day as its action date.**
  The date of this action - Item 3a on an Original or Solicitation, the 3b
  date on a Revision, the 3c date on a Final - earlier than today is a
  blocking finding, with **set to today** beside it. It can be set aside
  with a reason where the earlier date is deliberate. A Revision's Item 3a
  is the Original's and is not checked. It is read from the record when the
  status changes, so a draft saved clean weeks ago is stopped too: Ready to
  sign and Issued are refused with the reason, a request already Ready to
  sign goes back to Draft, bulk issue names the date, and the card shows
  "Item 3a dated ..., before today" instead of "validation clean". Issued,
  Cancelled and Skipped DD-254s are never flagged.

1873 assertions pass; both builds pass the native-browser smoke test.

## v3.4.0 — 18 December 2026

Tool version 2.191. The tool's own dropdown on every type-to-pick field, and a
No 18f box on templates.

- **Changed: type-to-pick fields use the tool's own dropdown.** The CAGE
  search, the requester e-mail, performance locations, the template and
  Contract Type fields on the cards, the security manager on a template row
  and the other fields that offer a list used the browser's own suggestion
  popup. Whether it opened on a click, and whether "0" found a CAGE with a
  0 in the middle, was up to the browser. Now a click or the Down arrow opens
  the whole list, and typing narrows it to entries containing the text
  anywhere, in upper or lower case. Pick with the mouse, or with the arrow
  keys and Enter; Escape closes it. A pick fills the form exactly as before:
  a CAGE fills Items 6a and 6b, a requester e-mail fills the name. The
  requester list shows each person's name, and can be searched by it.
- **New: No 18f on DD-254 templates and Contract Types.** A box in the
  Item 18 section of both editors. Ticked, it unticks and blanks the
  template's own 18f and locks it. Whenever the template is applied - at
  creation, from a card, from the template panel, and when a Revision is
  built from the current template - Item 18f on the DD-254 is unticked and
  its names are blanked, whatever put them there. Anything typed into 18f
  afterwards stands. It shows in the template summary and the template book,
  and the template spreadsheets gain a **No 18f** column.
- **Fixed: one bad library entry emptied every list.** A facility saved with
  a numeric CAGE (as a spreadsheet can store one) or an empty entry left by
  an old import stopped the page filling any of its lists, the CAGE search
  included. Such entries are skipped and a CAGE is read as text.
- **Fixed: four lists in the template block editor had no accessible name**
  (form marking, Items 12, 14 and 15). Found by this release's axe sweep,
  the first to open a template's blocks.
- **Demo:** the demo templates now find their security manager.

1854 assertions pass; both builds pass the native-browser smoke test.

## v3.3.1 — 13 December 2026

Tool version 2.190. A template saved from a form is saved as the variant for
the form's Item 1a / Item 1b pair.

- **Changed: Save this language template records Item 1b.** It recorded the
  form's Item 1a only, so a template saved from a Secret / None form was
  filed as Secret for any Item 1b. It now records Item 1b as well and is
  saved as the Secret / None variant. An Item 1b with no Item 1a, or above
  it, is not recorded.
- **Changed: Capture from form, the same.** Capturing a form into a plain
  template gives it the form's Items 1a and 1b. A template that already has
  its own Item 1a is a variant and keeps its pair: only its wording is
  replaced, so capturing never moves it to another pair.

1842 assertions pass; both builds pass the native-browser smoke test.

## v3.3.0 — 12 December 2026

Tool version 2.189. Templates for each Item 1a / Item 1b pair, colour-coded,
and picked for you when a DD-254 is created.

- **New: Item 1a / 1b variants of a template.** A DD-254 template or a
  Contract Type can now be kept in several versions, one per Item 1a /
  Item 1b pair: Confidential with no safeguarding, Secret with Secret
  safeguarding, Top Secret with Secret safeguarding, and so on. Any pair is
  allowed where Item 1b is not above Item 1a (nine in all). None and N/A in
  Item 1b are one "no safeguarding" variant. Each template row has an
  **Item 1b** list beside **Item 1a**, and **Make variant** copies a template
  for another pair, so only what differs has to change. A pair that already
  exists for the contract (or the Contract Type name) is refused.
- **New: colour by classification.** Variants are tinted and barred in the
  cover-sheet colours of their Item 1a level: Confidential blue (SF 705),
  Secret red (SF 704), Top Secret orange (SF 703). The level is always written
  beside the colour as well ("1a Secret · 1b Secret"). A template with no
  Item 1a level is the plain one and stays uncoloured.
- **New: Items 1a and 1b on the create screen.** Create DD-254 Workspace asks
  for Items 1a and 1b (optional). Give them and the template list picks the
  variant written for that pair. If the contract has none, its plain template
  is used and the dialog says so; with no plain template either, nothing is
  applied. A template you pick by hand follows Items 1a and 1b to its own
  variant when you change them. Items 1a and 1b go onto the new form.
- **A variant fills Items 1a and 1b only where they are empty.** What you
  entered stands, as the contract number always has, and a variant never
  writes an Item 1b above the form's Item 1a.
- **Copies and Contract Types.** A copy rebuilt from a template uses the
  variant for the Items 1a and 1b it carries. A DD-254 built from a Contract
  Type records which variant it used, since variants share a name.
- **Revisions and duplicates.** Each pair keeps its own revision chain, so a
  contract's Secret template is never treated as a later revision of its
  Confidential one, and variants of one contract are not flagged as
  duplicates.
- **Spreadsheets and packs.** The template spreadsheets gain Item 1a Level and
  Item 1b Level columns. Importing a spreadsheet or a colleague pack keeps
  variants of one name apart.

Unchanged: a template already saved keeps its Item 1a level (blank is the
plain template) and is read as fitting any Item 1b until you give it one.
Created without Items 1a and 1b, a DD-254 gets the template it always did,
except that a contract holding templates for different levels now gives its
plain template (and says variants exist) where before it applied none.
"Save this language template" and **Capture from form** record the form's
Item 1a level, as they have since v2.14, and leave Item 1b as any; set
Item 1b on the template row if the variant is for one safeguarding level.

1839 assertions pass; both builds pass the native-browser smoke test.

## v3.2.3 — 12 December 2026

Tool version 2.188. One fix: a template library could lose entries that
were added to it after you last closed it.

- **Fixed: entries added to a library after it was closed could be
  deleted.** Once a library had been opened in the editor and closed with
  **Done**, the editor kept its copy. Opening a different library, or
  opening the template book, saved that old copy again, edited or not. Anything added to the library in between from
  outside the editor was removed with no message: a performance location
  kept from a form, or entries brought in by a Full Backup restore or a
  colleague pack. The editor now discards its copy of a closed library as
  soon as anything else writes to that library. A library that is open on
  screen, or holds an edit not yet saved, is saved exactly as before.
- **What to check.** If a performance location or another library entry you
  expected is missing, add it again or restore it from a Full Backup taken
  before it went missing. Nothing on a DD-254 itself was affected.

1822 assertions pass; both builds pass the native-browser smoke test.

## v3.2.2 — 11 December 2026

Tool version 2.187. Your corrections to v3.2.1: Block 13 headings written
"Reference Item 11(m):", contract and task order paired in the issuance
e-mail, Item 13 rules by Item 1a level, and Item 18f on a copy.

- **Fixed: "Reference Item 11(m):" counts.** A Block 13 heading that writes
  the item letter in parentheses (Reference Item 11(m):, Ref Item 11(m):,
  11(m):, Reference Item 10(e)(1):) now satisfies the ticked box, the same
  as Ref Item 11m. It used to go unread, so the box-without-Item-13 warning
  stayed lit. Prose cross-references ("Reference Item 11(c) for guidance")
  still raise nothing. The Revision change report splits Item 13 on these
  headings too.
- **New: {contract-order} in the issuance e-mail wording.** Each DD-254's
  contract number with its own task order, "1234 - TO-0007"; a DD-254 with
  no task order gives its contract number alone. A new setting, **Several
  numbers in one issuance e-mail**, joins several DD-254s with AND (the
  default, as before) or with commas: "1234 - TO-1, 2345 - TO-2". It applies
  to {contract} and {contract-order}.
- **New: Item 13 rules by Item 1a level.** A rule can apply only **When Item
  1a is** Confidential, Secret or Top Secret, and can match **Whole words
  only**, so "Secret" is not found inside "Secretary". **+ Add
  classification-level rules** adds four warnings: with Item 1a at Secret,
  Item 13 must not say Top Secret or Confidential; at Confidential, it must
  not say Top Secret or Secret. Adding the set twice adds nothing twice.
- **Changed: a copy takes Item 18f from its template.** An 18f addressee
  left on the DD-254 being copied still never reaches the copy; one named by
  the template the copy is rebuilt from now does (v3.2.1 cleared both).

## v3.2.1 — 8 December 2026

Tool version 2.186. Contract numbers in the issuance e-mail, a clearer
template screen, a copy that never carries Item 18f, and a round of smaller
changes that make the tool quicker to follow and easier to use from the
keyboard.

- **Changed: {contract} in the issuance e-mail wording.** It now gives the
  Item 2a number, then the 2b number (2c when there is no 2b), as
  "1234 - 5678". One e-mail for several DD-254s joins them with AND:
  "1234 - 5678 AND 2345 - 6789". The task order has its own new field,
  {order}, and is no longer part of {contract}; add {order} to your wording
  if you want it. The built-in wording (boxes left blank) is unchanged.
- **Template Language screen.** Each prime contract's group is headed by its
  contract number alone, with a rule between one group and the next. A new
  task-order template is named by its order type, order number and prime
  contract number. Templates you already have keep their names.
- **Changed: a copy never carries Item 18f.** A copy rebuilt from a template
  that names an 18f addressee used to take that addressee. It now starts
  with 18f unticked and empty, like any other copy. Items 18a to 18e,
  Revisions, Finals and new DD-254s made from a template are unchanged.
- **Fixed: messages that never appeared.** Seventeen messages were silent,
  among them the one on **Done** saying what is still outstanding and the
  confirmation that the audit log was cleared. Six actions stopped with an
  error instead of a message; one was issuing a SAP subcontract with the
  subcontractor signature outstanding, which now warns, issues and writes
  the audit entry.
- **Success messages no longer stop the work.** The results of a restore, a
  recount, an import and an upload appear as a notice at the bottom right
  that stays until you dismiss it. The × or Escape dismisses it and puts the
  focus back where you were. Errors and refusals still wait for OK.
- **Back on the dashboard**, the DD-254 you just left is in view with its
  **Open** button focused.
- **A dialog taller than the window** scrolls inside itself instead of being
  cut off.
- **Narrow windows.** The top bar stays on one row. In the template
  libraries an address box shows its three lines without a scrollbar, the
  label fields are wider, and the Facility library no longer scrolls
  sideways.
- **Screen readers.** A step change is announced, for example "Step 3 of 8:
  Procurement, Item 9". The errors and recommendations panels no longer
  interrupt on every keystroke; the two counts are announced once after
  they settle.

1805 assertions pass; both builds pass the native-browser smoke test.

## v3.2.0 — 7 December 2026

Tool version 2.185. Your own issuance e-mail wording, spawned DD-254s dated
the day they are made, and a Section 508 pass with HTML editions of the
reports.

- **New: Issuance e-mail wording in Settings.** The subject and message of
  **Open e-mail** can be edited, with fields filled from the DD-254s being
  issued: {template}, {stage}, {type}, {title}, {contract}, {requestor},
  {contractor}, {count} and {attachments}. Issuing several DD-254s lists each
  different value once. Leave a box blank for the built-in wording. The
  (CUI)(CUI)(CUI) subject marking is still added automatically, and a custom
  message without {attachments} still gets the attachment list. Changes are
  written to the audit log and carried in a Full Backup.
- **A spawned DD-254 is dated the day it was made.** An Original, Revision or
  Final spawned on the dashboard shows "created" with today's date and "from
  the <stage> issued" with its parent's date, and its chain is grouped and
  sorted by its newest member.
- **Section 508 (WCAG 2.0 A and AA).**
  - Items 10 and 11: each tile's own checkbox is what the keyboard reaches;
    Space and Enter tick it once, and it is named and described by the
    tile's text. Unavailable tiles are announced as unavailable.
  - Badges and chips that open something (NISS, distribution, backup status)
    can be reached with Tab and opened with Enter or Space.
  - Every dialog is announced as a dialog with its title, takes focus when it
    opens, keeps Tab inside it, and returns focus to what opened it.
  - Names added where they were missing: the organisation picker, the number
    and text settings, and each row of the distribution dialogs.
  - The dashboard is a main landmark and the skip link goes to whichever main
    area is showing; side-panel headings are levelled; the calendar buttons
    are at least 24 pixels; the Settings e-mail preview reads in dark mode.
- **HTML editions of the three reports.** The revision change report, the
  template library and the review package can each be saved as an HTML file
  built for screen readers: real headings, tables with row and column
  headers, and the marking at top and bottom. The PDFs are unchanged and
  still offered.

1778 assertions pass; both builds pass the native-browser smoke test.

## v3.1.0 — 7 December 2026

Tool version 2.184. The interface redrawn: calmer, clearer, and the same tool
underneath. Nothing stored, checked or exported changed, and a draft saved by
v3.0.2 opens unchanged.

- **A new look.** Navy and slate, one set of spacing and type sizes, drawn
  icons in place of emoji on buttons and menus, and one focus ring everywhere.
  The icons are part of the file: still one offline HTML file, no network.
- **Dark theme.** The workspace goes dark; the DD-254 form stays on light
  paper, a shade softer than white, and the grey frame round it is gone.
- **The section list holds the form's controls.** The **Step by step / One
  page** switch is two buttons at the top of it. Beneath them: the step you
  are on, how many of the eight sections are clear, and **Show all
  instructions**.
- **Instruction panels wait to be opened.** They no longer open by themselves
  the first time a section is visited. **Show all instructions** opens or
  closes every panel at once.
- **Previous and Next under the form** as well as above it.
- **Counts on the right panel.** The Cross-checks tab shows how many items are
  outstanding, or how many recommendations when nothing is.
- **Item 3's rules fold away** after the first section, under a line saying
  how many apply. Rule reminders carry a neutral mark; red and amber are kept
  for findings.
- **Narrow windows.** Below 1180 pixels the right panel is a drawer: **Checks**
  in the bar above the form opens it; Escape, or a click beside it, closes it.
- **Dashboard.** The five status tiles are the filters; Total and the average
  are plain figures beside them. A card's status is a coloured picker.
  **Delete** has moved into the card's menu, last, apart from the rest. An
  empty dashboard shows the welcome card without filters that have nothing to
  filter.
- **Template libraries.** A breadcrumb leads back to the dashboard and its
  picker switches library. Exports and imports are in one **Import / Export**
  menu. Libraries whose rows fit on one line have column names.
- **Top bar.** Dashboard and Settings show which one you are on.
- Required wording is unchanged: the drafting-aid notice, the UNCLASSIFIED or
  CUI warning, the classification bars and the demonstration banner.
- The browser's **Print** of the working form is about 0.2% longer than in
  v3.0.2 because fields have slightly more padding. **Export Official DD-254
  (PDF)** is not affected: it is built from the form's data, not the screen.

1747 assertions pass; both builds pass the native-browser smoke test.

## v3.0.2 — 7 December 2026

Tool version 2.183. Unbatch, and the cards inside a batch stacked like the rest.

- **New: Unbatch on the batch header.** Breaks up the batch: its requests go
  back to the dashboard on their own, and nothing else about them changes.
  It asks first.
- **New: Unbatch in the selection bar.** Takes the ticked requests out of
  whatever batch they are in; the batches keep their other requests. Ticking
  a Revision takes out the request it belongs to. Requests from different
  requestors can be unbatched together.
- **A batch hold is never released by unbatching.** A request taken out of a
  batch that is on hold keeps the hold as its own and stays Blocked until it
  is cleared on its card. The confirmation says so and points to **Release
  batch** for clearing them all at once. The Batch dialog's "Take out of their
  batch" now works the same way.
- **The cards inside a batch are stacked** one above the other at full width,
  like the main list since v3.0.1, instead of two across.
- Every unbatch is written to the audit log of each request it touches.

1730 assertions pass; both builds pass the native-browser smoke test.

## v3.0.1 — 7 December 2026

Tool version 2.182. Two dashboard changes the owner asked for after v3.0.0.
Design only: nothing stored, checked or exported changed, and a draft saved by
v3.0.0 opens unchanged.

- **One DD-254 per row.** The dashboard's cards are stacked one above the
  other at full width again, as they were in v2.28.0, instead of side by side.
  A revision still sits indented under the DD-254 it came from, and the day
  headings still run across the list. With the extra width, a card's status,
  contract type, template and requestor e-mail sit on one line.
- **Larger New Solicitation and Original buttons.** The two new-draft buttons
  in the dashboard toolbar are 15px semibold and 42px tall, up from the
  standard 13px, 30px button. The search box starts slightly narrower so the
  toolbar still fits on one line at 1280 pixels and wider.

1721 assertions pass, none added or changed: no test pinned the card grid or
the buttons' size. Both builds pass the native-browser smoke test.

## v3.0.0 — 7 December 2026

Tool version 2.181. A new look: DD254 Interactive now looks and works like
SF328 Interactive. Design only: no behaviour, storage, rule or export changed,
and a draft saved by v2.28.0 opens unchanged.

- **The top bar.** Dashboard and Settings are always in the top bar at the
  right; the drafting-aid and UNCLASSIFIED / CUI notice runs beneath it. The
  dashboard is SF-328's: a toolbar with the new-draft buttons and **Manage**,
  and cards with coloured badges. The status counts stay large, colour-coded
  tiles, as in v2.28.0, rebuilt on SF-328's cards: the number in the status
  colour with a matching left edge, Total filled navy, and each status tile
  still a filter.
- **The form in three columns.** On the left, the list of sections, each
  with a red count of its errors or a tick once it is clean. In the middle,
  the form. On the right, the guide search and three tabs: **Cross-checks**
  (what the old right-hand validation panel held), **Language** (the
  language column, moved in) and **Guides & checklist**. Below 1180 pixels
  the columns stack.
- **The form bar.** The draft's title, Rename, Previous and Next, **Export
  Official DD-254 (PDF)** and **More exports**. Save Draft Workspace and Load
  Draft moved into More exports; the strip they shared above the form went
  when the guide search moved to the right panel. **Step by step** / **One
  page** switches the layout, as before.
- **"This DD-254" card.** A plain card at the head of the form replaces the
  dark header. It carries the form line, the tool and release versions, the
  SAP flag and the classification.
- **Findings** are notes with a coloured rule on a tinted ground; Item 3's
  state and the counts are chips with a progress bar; Settings is one card
  per setting plus an "About this build" table; dialogs are SF-328's.
- **Dark theme** is a change of colours throughout, dialogs included. The
  DD-254 form itself stays on white in the dark theme, as before, so what is
  on screen matches what prints.
- **One stylesheet.** Inline styles in the file went from 1,251 to 303 and
  `!important` in the stylesheets from 248 to 28, each with a comment saying
  why. Unused rules were removed.
- **Fixed in passing:** the Copy Attachments button's style attribute was
  malformed in v2.28.0 (no opening quote). It now uses the ordinary
  small-button style.
- **Not taken from SF-328:** its toasts (DD-254 reports in place and has none,
  and adding them would be new behaviour), its question cards and answer
  buttons (DD-254's items keep their own controls, restyled), and its dark
  form (see above). The pane headings in the right panel are visually hidden,
  because the tabs label the panes; screen readers still read them.

Exports were checked against v2.28.0 on one fixed record: the official PDF,
the XFA data and the preparer's worksheet are byte-identical. The CO package,
HTML and PDF, differs only in the release name it prints; the notes report and
the CO package PDFs also record the time they were made.

1721 assertions pass. One is new (the Language tab swaps the panes and stores
nothing); fifteen were restated because what they pinned moved from inline
markup to a class or a new place, each named in its phase commit. Both builds
pass the native-browser smoke test.

## v2.28.0 — 6 December 2026

Tool version 2.180. Batches: one person's requests, grouped by when they came in.

- **New: Batch.** Tick one person's requests on the dashboard and press
  **🗂 Batch…** in the selection bar. They are grouped under a header instead
  of being renamed "B1" and "B2". A batch belongs to one requestor: a
  selection from two people, or a request with no requestor e-mail, is
  refused with the names that need attention.
- **Named for you, renamed if you like.** A new batch is called
  "*Requestor* · Batch *n* · received *date*". The number counts up per
  person; the date defaults to the earliest selected request's creation day
  and can be changed in the dialog. **Rename** gives the batch your own name;
  a blank name returns to the automatic one.
- **Move between batches, or out.** Pressing Batch on requests that are
  already batched offers that person's other batches and **Take out of the
  batch**. Follow-on Revisions and Finals stay with their Original.
- **Hold and release the whole batch.** **Hold batch** puts every open
  request in the batch on hold (Blocked) with one reason. **Release batch**
  clears that hold; a request with another open hold of its own stays
  Blocked, and you are told which.
- The batch header shows the count by status, collapses, and **Select**
  ticks every request in it. Search finds a batch by its name. A duplicated
  or follow-on DD-254 starts outside any batch. Every batch change is written
  to the audit log of each request it touches.
- **Fixed: the selection-bar buttons are readable.** Issue selected, Batch,
  Export selected and Clear selection showed white text on the browser's
  light-grey button. They are now white on dark slate, in light and dark
  themes; any other dashboard button without its own colour gets the same.

1720 assertions pass; both builds pass the native-browser smoke test.

## v2.27.0 — 5 December 2026

Tool version 2.179. Your own checks on Item 13 wording, by stage.

- **New: Item 13 rules (Settings).** Each rule names some wording and says
  whether Item 13 **must contain** it or **must not contain** it, on any of
  Solicitation, Original, Revision and Final. "A Solicitation must contain
  'for solicitation purposes only'" and "an Original must not contain
  'solicitation'" are the two shapes it was built for.
- **Severity is chosen per rule.** A **Warning** shows with the
  recommendations and holds nothing. **Blocking** holds the DD-254 at Draft,
  like any other finding, until the wording is fixed or the finding is set
  aside with a reason.
- **The stage comes from the record.** A DD-254 opened from the dashboard is
  checked as the Solicitation, Original, Revision or Final it is; a form with
  no record is read from its own solicitation marking and Item 3.
- Matching ignores capital letters, extra spaces and line breaks, curly
  quotes and long dashes, so wording pasted from Word still counts. A rule
  with no wording or no stage is kept but checks nothing.
- Every change to a rule is written to the audit log, and the rules travel in
  a Full Backup with the other settings.

1707 assertions pass; both builds pass the native-browser smoke test.

## v2.26.0 — 1 December 2026

Tool version 2.178. The template list is organised by contract, and a copy no
longer carries the task order or Item 18f.

- **New: the template list is racked and stacked.** In the create and copy
  dialogs, **DD-254 template** opens a list with one group per prime contract,
  the contract you typed first and marked *matches this DD-254*. Under each
  contract: its current DD-254 with its version (*v2 Gov Rev 1*); the task
  orders that **follow the prime contract** nested beneath it, each saying it
  uses that DD-254; and, under *Orders with their own DD-254*, the orders that
  have one, each with its own version. Closed contracts come after the open
  ones, and templates with no contract number last.
- **Current revisions only.** A superseded revision is no longer offered when a
  DD-254 is made. It stays in the repository as the record of what earlier
  DD-254s were built from.
- **A typed order that follows its prime lands on its own line**, and the
  dialog says so: "Task Order 0005 follows prime contract … “Aurora prime”
  (v2 · Government Revision 1) will be applied." Choosing such a line applies
  the prime's current template.
- **Type to filter** by contract, order or template name. The list works from
  the keyboard (arrows, Enter, Esc) and every line has a spoken name for a
  screen reader.
- **Changed: a copy does not carry the original's task order.** The task order
  box in the copy dialog starts empty. A box left empty now also clears the
  order on the copied form, the "specific to the order above" box and the
  supported-effort line in Item 13 — it used to leave the original's number
  on the form.
- **Changed: a copy does not carry the original's Item 18f.** The copy starts
  with 18f unticked and no address. A template that names an 18f addressee
  still supplies its own. Items 18a to 18e are kept. A Revision or a Final
  keeps the order and 18f, as before.
- Unchanged in this version: the Contract Type list, the template picker above
  Item 13 and the template box on a dashboard card.

1697 assertions pass; both builds pass the native-browser smoke test.

## v2.25.1 — 26 November 2026

Tool version 2.177. A patch release of verified defects from the November 2026
architecture review (Phase 0 of the roadmap).

- **Fixed: a received DD-254 now joins its contract's revision chain.**
  *Create from a received DD-254* never recorded the contract number, so an
  imported government Revision could not join the chain v2.25.0 introduced: no
  *Revision needed* flag and no automatic use of the latest revision. The
  import now takes Item 2a as the template's prime contract — and, for a task
  order's own DD-254, the order number and type from "PRIME | Task Order N".
- **Items 1a and 1b of a received DD-254 are recorded, not applied.** The
  import preview, the template's row and the revision review show what the
  source said ("Items 1a/1b as received: Secret / None"). They are never
  written to a form; Items 1a and 1b stay the preparer's.
- **Templates that cannot join a chain say so.** A template recorded as an
  Original or a Revision but with no prime contract — every received DD-254
  imported before this version — shows *Contract number missing — revision
  chain cannot include this* on its row until a contract number is entered.
- **Fixed: an autosave could bring back a deleted DD-254** that was deleted
  while it was open. It no longer writes a record that is not stored.
- **Fixed: the completion meter could never pass 50%.** A fully answered form
  now shows 100%.
- **Item 12 reads as required**, as it is validated: Q1 (DIRECT or THROUGH) is
  required; Q2, the public release authority, is optional.
- **Item 7 says one thing:** it is the one subcontractor this DD Form 254 is
  issued to. The contradictory "informational only" line is gone.
- The export file-name settings call 16a the GCA name, as the form does.
- **Removed: the subcontract flow-down ceiling** between a DD-254 and the record
  it was spawned from, and its dashboard chip. Every such record is an earlier
  issuance of the same contract, so it could never fire; it returns when a
  subcontract can be linked to its prime. The CO review packages still list the
  boxes that need GCA approval before they are flowed down.
- Removed hidden panels that were rebuilt on every keystroke and never shown.
  The CO review packages are unchanged.
- The demonstration build's banner now says it keeps your changes in the
  browser until its site data is cleared — it never reset on refresh.

1683 assertions pass; both builds pass the native-browser smoke test.

## v2.25.0 — 25 November 2026

Tool version 2.176. A contract's templates are a revision chain.

- **New: the revision chain.** Each government DD-254 for a contract is entered
  as its own DD-254 template, recording its source — Original, Revision 1,
  Revision 2. The templates filed under one prime contract and task order are
  now read as that contract's chain, ordered by the government's revision and
  then the source date, and numbered ours: **v1 · Government Original**, **v2 ·
  Government Revision 1**, and so on. Templates with no source type recorded
  are not chained: they are not known to be revisions of one another.
- **A new DD-254 is built from the highest revision.** Typing a contract with
  several revisions saved used to report "several templates match" and apply
  none; it now applies the latest and says it is the latest of how many.
- **DD-254s built from an earlier revision are flagged.** When a newer revision
  is entered, the dashboard says how many DD-254s were built from an earlier
  one and puts **Revision needed** on each card. **Review** lists them:
  **Revise** spawns a Revision built from the newest template (preselected in
  the spawn question), **Open** takes you to a DD-254 still being prepared,
  where **Update to new template** leads to the newest revision, and
  **Exempt…** records why one stays as it is — until the next revision. Only
  the newest DD-254 in each line is listed; Cancelled and Skipped ones are not.
- **Each DD-254 says what it was built from.** The card shows the template, its
  version and the government revision, and the day it was applied — the record
  that this DD-254 was issued with this template on this date.
- **Pickers say which templates are superseded**, so an older revision is not
  chosen by mistake.
- Task orders now pick their source by the same order — the government's
  revision number first, then the date.

1667 assertions pass; both builds pass the native-browser smoke test.

## v2.24.0 — 25 November 2026

Tool version 2.175. The template check also happens when a DD-254 is spawned.

- **New: spawning asks whether to build from the current template.** When the
  template a DD-254 was built from has changed in the repository, spawning an
  Original from a solicitation, or a Revision or Final from an Original, says
  so before anything is made. **Build from the current template** is
  preselected and writes Items 10 to 16 and 18, and Item 13, from the template
  as it is now; **Keep the wording** carries what the parent says, and the new
  DD-254 shows the "Template changed" banner when opened. For an Original the
  question sits inside the spawn dialog; a Revision or Final gets it as a short
  dialog of its own. Either choice is written into the audit entry.
- **Why it matters most for a Revision:** its parent is usually Issued, and an
  Issued DD-254 is never warned — so the question was not asked at the moment
  it most mattered.
- **An unchanged template spawns exactly as before**, with no question.

1660 assertions pass; both builds pass the native-browser smoke test.

## v2.23.0 — 25 November 2026

Tool version 2.174. A DD-254 says when the template it was built from has
changed.

- **New: "Template changed — update to new template."** Applying a DD-254
  template or a Contract Type now records which template it was and a
  fingerprint of what it said. Every time the DD-254 is opened — and every time
  it is checked while open — the template is read again from the repository. If
  it has changed, a banner under the title names it and the date it was
  applied, and the same warning is listed with the other findings, so **Done**
  shows it.
- **Update to new template** re-applies the template as it is now, after one
  confirmation that says what will be rewritten. **Keep this version** leaves the
  DD-254 as it is and records that in the audit log; the warning comes back if
  the template changes again.
- **Only real changes count.** A blank field filled in by the editor, an
  unticked box written out, spaces at the end of a line, an upgrade's internal
  stamp, a new name or a new last-updated time are not changes.
- **A template removed from the repository is reported too**, without an update
  button: there is nothing to update to.
- **Not on Issued, Cancelled or Skipped DD-254s** — they are the record of what
  went out.
- **DD-254s made before this version** start watching the day they are first
  opened in it: the template as it stands that day is the starting point.

1654 assertions pass; both builds pass the native-browser smoke test.

## v2.22.0 — 24 November 2026

Tool version 2.173. The template library as a searchable document, closed
contracts flagged in red, and an award that asks for its contract number.

- **New: export the template library as a PDF or a Word document.** Manage ›
  Share templates › **Export template library (PDF / Word)**, or **📚 PDF /
  Word** in any template screen. Tick the repositories — the four that hold
  template language are ticked to begin with — and choose a format. Each
  template is laid out by Item, with a heading for every template and every
  Item, so Word's Navigation Pane and the PDF's bookmarks list them all and the
  wording can be searched for. Every Item 10 and 11 box says whether the
  template ticks it and whether its wording always applies or waits for the
  box. The document is a copy: edit wording in the tool.
- **The export is screened before it leaves.** When this browser holds a
  sensitive-terms list, a template containing a listed phrase is named — the
  phrase never is — and the export waits for a yes. The marking is CUI when any
  included template is recorded as producing a CUI form.
- **The Word file is a genuine .docx, written by the tool itself.** No new
  third-party code: the archive a .docx needs is about forty lines here.
- **New: mark a contract closed, in the template.** Each DD-254 template has a
  **Contract closed** box, which records the day it was ticked. A closed prime
  contract closes every order under it; a closed task-order template closes
  that order only.
- **A closed contract is flagged red wherever it is used.** Its templates read
  **CLOSED** in every picker. Choosing one, or typing its contract number, puts
  a red line in the create, copy and spawn dialogs. On the form, a red banner
  sits under Item 2a and a finding holds the DD-254 at Draft until it is set
  aside with the reason it is being prepared — which records the "why" on the
  DD-254 and in the audit log. A DD-254 already Issued, Cancelled or Skipped is
  never flagged: contracts close after their DD-254s go out.
- **Changed: spawning an Original asks for the contract it is awarded under.**
  It used to happen without a question, carrying the solicitation's Item 2a
  across and leaving Block 2b blank. The dialog starts with Item 2a empty —
  **Same as the solicitation** keeps that number with one press — requires
  Block 2b as creating an Original always has, and names the Original from the
  contract given. A Revision or a Final is spawned as before.

1645 assertions pass; both builds pass the native-browser smoke test.

## v2.21.1 — 18 November 2026

Tool version 2.172. Items 4 and 5 always have an answer.

- **Fixed: Items 4 and 5 could be issued blank.** No template carries them,
  and a new DD-254 opens with both unanswered. The tool read "unanswered" as
  No, so nothing was flagged — while the exported form went out with neither
  box ticked in Block 4 or Block 5. An unanswered Item 4 or Item 5 is now a
  finding that holds the DD-254 at Draft, the two Yes/No rows are outlined in
  red until answered, and **Done** lists them with the rest.
- **The page no longer pre-marks No.** It only ever did so on a page nobody
  was working on; every DD-254 cleared it on opening.
- **A copy answers Items 4 and 5 again.** Whether this is a follow-on, and
  whether it is a final, belong to the contract and issuance the copy is for,
  and a copy is usually made for a different one. The preceding contract
  number, the request date and the retention period are cleared with them. A
  revision keeps its answers.
- **Fixed: selecting an Item 4 finding did not take you to Item 4.**
- DD-254s you already have are not changed. One with Items 4 and 5 unanswered
  shows the finding the next time it is opened; issued, cancelled and skipped
  records are left as they went out.

1614 assertions pass; both builds pass the native-browser smoke test.

## v2.21.0 — 16 November 2026

Tool version 2.171. The template is chosen where a DD-254 is made, and a copy
is named for the contract it is given.

- **New: "Which template is this DD-254 built from?"** The dialog that creates
  a Solicitation or an Original now carries the choice. **DD-254 template**
  lists the templates saved for individual contracts, with the one filed under
  the number you typed already selected — what the tool did before, now
  visible. **Contract Type** lists every Contract Type you have saved. Pick
  another, or pick none. It is a control inside the dialog, not a question that
  has to be answered: a DD-254 with no template costs nobody a click.
- **The same choice when you copy.** The copy dialog asks it about Blocks 10 to
  16 of the copy. Where the original's language may simply come across, **Keep
  as copied** is offered and is the default; choose **DD-254 template** or
  **Contract Type** and Blocks 10 to 16 are rebuilt from the one you pick. A
  copy of a DD-254 built from a contract's own template is still never offered
  **Keep as copied** (v2.20.0) — but you can now pick which template rebuilds
  it instead of taking whichever is filed under the number.
- **A DD-254 template filed under a different contract can be chosen, and the
  dialog says so** before anything is created: "It is filed under …, not the
  contract entered here".
- **Changed: a copy is named for the contract you give it.** A copy was called
  "Copy of …" whatever was changed in the dialog, so a copy made for another
  contract carried the first contract's number until somebody opened the pencil
  and retyped it. The name is now shown in the copy dialog and follows the
  fields as you change them. With nothing changed it is still "Copy of …", so
  the two can be told apart; a name of your own on the original stays "Copy of
  …" until something identifying is changed; and a name typed in the box is the
  name.
- **Fixed: the pencil follows the contract number.** A name the tool wrote now
  follows the fields in the pencil dialog too. It used to recognise only one
  exact spelling, so a solicitation (which carries a suffix) and a copy
  ("Copy of …") both counted as typed by hand and kept the old number.
- **Fixed: the pencil no longer drops a solicitation's number from the record.**
  The pencil shows no solicitation row, and wrote the solicitation number out
  of the DD-254's identity every time it was used. Item 2c itself was never
  touched; the identity now keeps what the dialog did not ask about.
- **Fixed: a Contract Type applied when a DD-254 was created was not recorded
  on it.** It was applied to the form and then forgotten by the record. The
  DD-254 now carries the Contract Type it was built from, as one applied later
  from the form always has.

1607 assertions pass; both builds pass the native-browser smoke test.

## v2.20.1 — 13 November 2026

Tool version 2.170. A solicitation is named for its solicitation number.

- **Fixed: a solicitation's name left out its own number.** An Original is
  named requester, contract, subcontract number. A solicitation was named
  requester, contract, *Solicitation* — the solicitation number appeared
  only when there was no contract number at all, so two solicitations under one
  contract had the same name on the dashboard. It now reads requester,
  contract, solicitation number, *Solicitation*, the same shape as an Original.
- **Solicitations you already have are brought into line** the first time this
  version opens: one still carrying the name the tool gave it gains its number.
  A name you chose yourself is never rewritten — only an exact match with
  what the tool itself wrote.

1589 assertions pass; both builds pass the native-browser smoke test.

## v2.20.0 — 13 November 2026

Tool version 2.169. A copy no longer carries another contract's Block 13, and
a solicitation's copy dialog shows everything it should.

- **Changed: copying a DD-254 built from a DD-254 template leaves Blocks 10 to
  16 behind.** A DD-254 template is written for one contract, so its language
  on a copy is right only if the copy is for the same contract — and a copy is
  made precisely when it usually is not. That is how a finished DD-254 got
  copied, Block 13 went unedited, and the wrong contract's wording was issued.
  The copy dialog now says so, starts with the contract fields **empty**, and
  will not copy until you name the contract: choose one from the repository,
  type one, or press **Same contract** to reaffirm the original's.
- **The dialog says what will happen before it happens.** Name a contract and it
  reports which template will rebuild Blocks 10 to 16 — or that none is saved
  for that number and they will start blank. The rebuild uses the template as
  it stands in the repository today, so a copy takes the current wording for
  the contract rather than whatever the original had been edited into.
- **A copy built from a Contract Type, or from nobody's template, is carried
  whole, exactly as before.** A Contract Type is written for a kind of
  contract; its language is as right on the copy as it was on the original.
- **Fixed: a solicitation's due date was missing from the copy dialog.** The
  form stores dates as YYYYMMDD and the dialog's date field shows nothing for
  anything but YYYY-MM-DD, so a due date typed on the form arrived blank. The
  same fix reaches the create and rename dialogs.
- **Fixed: the copy dialog scrolls.** The solicitation fields and the security
  manager are its last rows, and on a laptop screen they sat below the fold
  with no way to reach them.

- **Fixed: standard language you have edited is still standard language.** The
  mandatory rule compared Item 13 with the library character for character, so
  changing a contract number or a sentence made it report that standard
  language was missing while you were looking at it — and the automatic
  insert then wrote a second copy beside the first. An entry now counts while
  most of its wording survives. Delete the paragraph and it is still gone;
  rewrite it past recognition and the finding returns, to be set aside with a
  reason like any other.

1583 assertions pass; both builds pass the native-browser smoke test.

## v2.19.0 — 11 November 2026

Tool version 2.168. Items 14 and 15 close up on the exported PDF, the caveat
engine says what pressing Apply would do, its guidance lands where the box it
belongs to reads, and a solicitation whose bids-due date has passed cannot be
issued.

- **Fixed: Items 14 and 15 marked No no longer print an open, empty
  explanation box.** The DD Form 254's own template hides that field — but on
  the *change* event, which fires when somebody clicks the radio in Adobe. A
  form filled from saved data never clicked anything, so the box stayed as the
  form draws it. The embedded form now carries one start-up event per field
  that runs the form's own rule when the document opens. **This is the one
  change this tool has ever made to the embedded DD Form 254**; it is written
  up in `THIRD_PARTY_NOTICES.md` and the release assessment, and the form is
  otherwise byte-for-byte what it was.
- **Fixed: the caveat engine's Apply button looked disabled before it was
  used.** It took the panel's default grey whether there was work to do or
  none. It is now blue while something is outstanding, blue with a green tick
  once the form already says what the answers say, and grey only when there is
  genuinely nothing to apply. The tooltip says how many boxes and paragraphs
  are waiting.
- **Fixed: guidance goes where its box reads.** A clause for Item 11c was
  appended to the end of Item 13, so it could sit below Item 18 wording
  somebody happened to add first. Clauses now sort by the box they belong to —
  10a before 10b before 11c before 11l — whoever wrote them, the template or
  the engine. The supported-effort line still opens Item 13 and the classified
  mailing address still closes it.
- **New: a solicitation whose bids-due date has passed cannot be issued.** The
  date is checked against today: a DD-254 that would tell bidders to respond by
  a day that is gone is held at Draft with a finding naming the date. It can be
  set aside with a written reason where a late issue is deliberate, and a
  DD-254 already issued, skipped or cancelled is left alone — the finding is
  about issuing, and history has nothing to answer for.

1568 assertions pass; both builds pass the native-browser smoke test.

## v2.18.0 — 9 November 2026

Tool version 2.167. A security manager is offered once per programme they run,
and naming a programme narrows the list to the managers assigned to it.

- **In both template repositories, the security manager list is one entry per
  manager and programme** — *Schmuckatelli, Joe · WINDFALL*, *Schmuckatelli,
  Joe · OCEAN BREEZE* — and choosing one sets the manager **and** the programme
  in a single action. Until now it listed bare names, and a manager who runs
  several programmes left the programme blank for you to fill in afterwards.
- **Naming the programme first narrows the list** to the managers that
  programme is recorded against in the Security Manager repository. A manager
  with no programme recorded is offered only while no programme has been
  chosen: with one named, a manager who does not run it is not an answer.
- **A programme a manager is not assigned to is said out loud**, on the row,
  rather than quietly dropped — it is usually the programme that is wrong, not
  the manager, and the row is where either can be corrected. Typing a name
  still works, and still waits where the manager runs several programmes.
- **Creating a DD-254 lists every programme a manager runs** —
  *Schmuckatelli, Joe · WINDFALL · OCEAN BREEZE · HIGH TIDE* — instead of
  whichever was recorded first. The record keeps the whole list; the single
  programme stays blank where the manager runs several, because the dialog
  cannot know which one this DD-254 is for. The template row is where that is
  answered against the contract.
- **Everywhere a manager is shown on a DD-254** — the distribution panel, the
  issuance record — now shows every programme they run. A manager recorded
  before this release, carrying one programme, reads exactly as before.

1560 assertions pass; both builds pass the native-browser smoke test.

## v2.17.0 — 6 November 2026

Tool version 2.166. An organisation can require that a contract template was
used, Done says what is still outstanding, and text wraps everywhere it is
typed.

- **New setting: Contract template — Optional or Mandatory.** Mandatory means a
  DD-254 built from no template at all cannot leave Draft. Any of three things
  counts as used: the template selected above Item 13, the Contract Type
  recorded on the DD-254, or the template whose wording the form is carrying —
  because all three are a template having been applied. A form that genuinely
  has none can still be set aside with a written reason, like any other finding,
  and changing the setting is written to the audit log. It sits beside
  **Standard language — Optional or Mandatory**, which already worked this way.
- **Done now says what is outstanding.** The last step's button wrote a single
  line under the buttons pointing at the panel on the other side of the screen,
  so a DD-254 missing its mandatory standard language or its contract template
  reached the export with nothing said. It now lists what is outstanding, and
  says plainly when nothing is — a prompt that only ever warns is one people
  learn to click through.
- **Text wraps.** Item 13 and every text box in both template repositories broke
  lines at spaces only, so an SCG number, a long contract number or a pasted URL
  ran off the side of the box behind a horizontal scrollbar. Those boxes now
  wrap anywhere a long token needs to, and the repository boxes can be dragged
  taller.

**Known, not fixed in this release:** on the dynamic PDF, Items 14 and 15
marked **No** leave their explanation box open and empty instead of closing up.
That box is hidden by a script in the DD Form 254's own template, and that
script runs on the *change* event — when somebody clicks the radio in Adobe.
A form filled from saved data never fires it, so the box stays as the form
draws it. Fixing it means adding a start-up script to the embedded form's
template that applies the same rule, which needs checking in Adobe on a real
export before it ships.

1551 assertions pass; both builds pass the native-browser smoke test.

## v2.16.0 — 6 November 2026

Tool version 2.165. Template language marked *Applies when its box is ticked*
now waits for the workflow, and required attachments travel with the template
that was applied.

- **Changed: a clause that waits is no longer asserted by its own template.**
  Marking wording *Applies when 11d is ticked in the workflow* means the
  template does not answer that question: applying it neither ticks 11d nor
  writes the wording. The preparer ticking 11d on the form is what puts the
  clause in, and unticking takes it back out. Until now the template ticked the
  box itself, so the condition was true the moment the template was applied and
  the wording went straight in — which is the opposite of what the setting
  says.
- **Wording marked *Always applies* is unchanged:** the template states the box
  as it always did and writes the wording into every DD-254 built from it. That
  is now the setting to use for wording a contract type always carries.
- **Every box the template is not deferring behaves exactly as before**,
  blanks included: a box with no wording of its own is still stated by the
  template, ticked or not.
- **Your existing templates are unchanged.** Wording already stored is stamped
  once as **Always applies** — which is what it has been doing all along,
  whatever its setting read — so templates you never edited go on asserting
  their boxes and writing their wording exactly as they do today. The stamp
  happens the next time each template is read, and from then on the settings in
  it are yours: set any clause back to *applies when its box is ticked* in the
  editor and it stays that way. Wording you add from now on waits for its box
  by default.
- **Fixed: required attachments recorded on a template now reach both lists.**
  They were read through the template picker above Item 13 and the Contract
  Type recorded on the record, so a template applied from the library
  contributed none of its attachments — not to the form's own reminder, and not
  to the issue screen that lists what has to be attached before sending. The
  DD-254 now carries what the applied template requires, so both lists agree
  and an attachment both libraries ask for is listed once.
- The **demo** shows the distinction: *Task Order 0042 — Meridian* asserts 11c
  and keeps an 11d clause waiting, and lists two required attachments.

1543 assertions pass; both builds pass the native-browser smoke test.

## v2.15.2 — 6 November 2026

Tool version 2.164. A fix: the Item 13 supported-effort line follows the task
order's coverage — present when the order runs under its prime's DD-254,
absent when the order has a DD-254 of its own.

- **Fixed: a task order running under its prime's DD-254 was generated with no
  supported-effort line.** The order field was filled in and Item 13 said
  nothing about which effort the guidance was for. Every DD-254 generated from
  the order repository is composed and saved before it is opened, and that path
  never went through the writer that puts the line in. The line is now written
  where the DD-254 is built, so it is on the record before anyone opens it.
- **Fixed: an order with its own DD-254 kept the line while Item 2a also named
  the order.** Item 2a carries the prime and the order together on the face of
  the form — the line was the same fact a second time, and the preparer was
  deleting it by hand. Ticking **This outgoing DD Form 254 is specific to the
  order above** now takes the line out; unticking it puts the line back.
- **Fixed: creating a DD-254 and typing the order number at the same time.**
  The order number is written after any matched template is applied, so the
  line was not written until somebody typed in the order field again.
- **A task-order DD-254 made before this release** gains or loses the line the
  next time it is opened, whichever its coverage calls for. An **Issued**
  DD-254 is the record of what was sent and is left exactly as it went out, as
  with every other line the tool maintains.
- **Fixed, found while testing the above: an autosave in flight could overwrite
  a DD-254 you had just left.** The autosave re-read which record was open
  after it had already read the form, so closing or switching records at that
  moment wrote the open form's content onto the record just left, or wrote a
  record with no identifier at all — which browser storage rejects and
  reports as a storage failure. A save now belongs to the record it started on,
  and is abandoned if that record is no longer the open one.

1530 assertions pass; both builds pass the native-browser smoke test.

## v2.15.1 — 3 November 2026

Tool version 2.163. A fix: an Item 10 or 11 box governs its own template
wording again — whichever repository the template came from, and however it
was applied.

- **Fixed: wording that waits for its box was written in anyway, and could not
  be taken out.** Unticking the box left the clause in Item 13 to be deleted by
  hand, and ticking a box the template had left alone inserted nothing at all.
  The box trigger only ever read the template picker above Item 13 — and
  the dashboard's own apply paths never set that picker, while a **Contract
  Type** template is not in the store that picker reads, so for that whole
  repository the box did nothing. Applying a template now records what it says
  for each box on the DD-254 itself, so the box goes on working afterwards
  whatever applied it, and keeps working if the template is edited later.
- **Fixed: wording marked *Always applies* was silently dropped** by
  whole-template application whenever the template did not also tick that box
  — which is the one case the setting exists for.
- **Fixed: a clause that waits can now be written at all.** The wording box and
  its setting only appeared while the template ticked that Item 10/11 box, and a
  template that ticks the box asserts it on every DD-254 from that template. So
  *Applies when its box is ticked* had nowhere to be typed. Wording is now shown
  and editable for a box the template leaves unticked — which is how a
  clause is kept ready without asserting that it applies.
- **Fixed: Item 11c's testing and production wordings** are used when a whole
  template is applied, not only when the box is ticked afterwards. A DD-254
  written in the background is given its own answer about what the effort is,
  never whatever the DD-254 on screen says.
- **Applying one block's selections** follows the same two rules as applying a
  whole template, because the two must not mean different things about the same
  clause.
- The **demo** shows it: *Task Order 0042 — Meridian* asserts 11c and keeps
  an 11d clause ready. Tick 11d and it appears; untick it and it goes.

1522 assertions pass; both builds pass the native-browser smoke test.

## v2.15.0 — 2 November 2026

Tool version 2.162. A security manager is one listing however many programmes
they run, Block 18f stops disappearing, and Item 11c can say one thing about
testing and another about production.

- **A security manager runs as many programmes as they actually do.** One
  listing, with a programme each on its own line and a **+ Programme** button.
  Entering the same person four times to cover four programmes meant four
  copies of their name and address to keep in step, and three of them went
  stale. Assigning that manager to a contract template then asks which of their
  programmes the template is for: one is filled in, several are offered and
  none is chosen, because picking one of somebody's programmes for them is how
  a DD-254 ends up matched to another programme's standard language. Your
  existing managers are unchanged and read as the one programme they have.
- **Fixed: Block 18f no longer disappears behind a template.** A Revision has
  always inherited 18f from its Original correctly — what took it away was
  the first template applied afterwards, which cleared the box and the address
  with it. A template that does not tick 18f is silent about distribution, not
  a statement that nobody else needs a copy, so it now leaves it alone. A
  template that **does** tick 18f still ticks it on the form and opens the
  field, as before.
- **Fixed: a template that ticks 18f without naming anybody** no longer wipes
  the address already on the form. That combination produced a distribution
  instruction addressed to nobody, which is the one state the issuance gate
  refuses to send.
- **Item 11c can carry two wordings.** A **Testing** box and a **Producing**
  box sit beside the general one. With the acquisition caveat engine on, it
  asks what this effort is — testing, production or both — and writes
  the matching wording into Item 13; "both" writes both, testing first. With
  the engine off, or the question unanswered, the general wording applies
  exactly as it does today. Where a template supplies the wording, the
  engine's own 11c paragraph stays out of the way.
- The **spreadsheet** carries all of it: one `Programs` column for a manager's
  programmes, and `11c Testing` and `11c Producing` columns for the two
  wordings.

What a purpose answer does **not** do is change which boxes are ticked. Whether
Item 11c applies is still whether classified information is generated, which
the engine's existing questions decide.

1512 assertions pass; both builds pass the native-browser smoke test.

## v2.14.1 — 24 October 2026

Tool version 2.161. The demonstration portfolio gains the people who requested
its DD-254s, and the requester search shipped in v2.14.0 gains a correction
that came straight out of being able to see it work.

- **The demonstration portfolio now has requesters.** Every example DD-254 in
  the demo arrived from nobody — no draft carried a requester and the
  repository was empty — so **Manage → Requesters** opened blank and the
  requester search added in v2.14.0 had nothing to search. Each example is now
  requested by the programme contact for its contractor, and the repository is
  built from those examples, so each person's issued count is the number of
  their DD-254s that actually went out.
- **One demonstration address is shared by two people**, because programme
  desks are shared in practice. Picking it names both and fills in neither,
  which is what the tool does rather than choosing between them.

- **Fixed: a name filled in from one address no longer survives a change to
  another.** Pick an address the tool knows and the name fills in; change to an
  address two people share and it said "the name is not filled in" while the
  previous person's name was still in the field. A DD-254 created from there
  would have gone out recording the wrong requester. A name the tool filled in
  is now withdrawn when the address stops identifying one person; a name you
  typed yourself is still never touched.

1488 assertions pass; both builds pass the native-browser smoke test.

## v2.14.0 — 24 October 2026

Tool version 2.160. The language your templates hold is beside the form,
permanently, and it is in one place rather than two.

- **The language rail cannot be hidden.** It was a tab you could close, and the
  choice was remembered, so an operator who closed it once went on issuing
  DD-254s without ever seeing the wording their own templates held. There is no
  tab, no stored state and nothing to reopen. On a narrow screen it narrows; it
  never disappears.
- **Standard Language and Contract Templates That Fit have left the right-hand
  panel.** Both libraries were listed twice, and the right-hand copies were the
  ones that could only look. The rail now carries the whole of what that panel
  did — what the list was narrowed to and why, the entries written for
  something else one link away, each entry's opening words — and insertion
  happens where you are reading.
- **Contract language can be applied from the rail.** The removed panel's Apply
  button called the contract-type chooser with a single identifier where it
  expected a list, so it would have failed outright. The rail uses the same path
  the form's own template picker uses, which asks before it replaces anything.
- **A piece of template language either always applies, or waits for its box.**
  Chosen in words beside the wording it governs, where v2.12.0 had a checkbox
  called "always insert". Always-language is written into every DD-254 built
  from that template and unticking the box does not withdraw it, because the box
  was never what put it there. Everything else stays out until its own Item 10
  or 11 box is ticked on the form.
- **The intake caveat checklist is gone.** It was a second gate on the same
  clause, and a clause that can be suppressed from two places is a clause that
  silently fails to appear. The box on the form is the trigger, and it is the
  only one.
- **Per-box template language now fires on a template matched at intake.** This
  was a real defect: a draft created from a matched template never recorded
  which template it came from, so ticking 11d afterwards inserted nothing and
  the feature looked as though it did not exist.
- **A contract template says what it is for on its own row** — name,
  programme, scenario and Item 1a level, as four controls, the way a standard
  language row has had them. The level and scenario moved out of Edit blocks
  rather than being copied onto the row, so one fact still has one control.
- **The requester e-mail searches the requesters on file.** It offers every
  address on record and fills the first and last name from the one you pick. An
  address nobody has used says so, and its listing is created with the DD-254. A
  name you typed yourself is never written over, and an address two people share
  names them both instead of choosing one.

1487 assertions pass; both builds pass the native-browser smoke test.

## v2.13.0 — 24 October 2026

Tool version 2.159. Contract templates are offered the way standard language
already was: the tool works out which ones fit the DD-254 in front of you
rather than leaving you to remember.

- A contract template now records **what it is written for** — a programme, an
  **Item 1a level**, and whether it is for a **purchase** or for **bids**. All
  three may be left as Any or Either, and a template saved before this existed
  reads as Any on every one of them, so nothing disappears from a library the
  first time this version opens it.
- A new **Contract Templates That Fit** panel sits beside the form, listing
  only the templates that match, each with an Apply button, and a link to the
  rest with a count of how many are written for something else. It is the same
  panel the Standard Language section has had, answering the same question.
- Capturing a form into a template records the Item 1a level from the form, so
  a captured template knows what it was written for without being told.
- The level is read from the template first and from captured data second, the
  same two-place lookup the programme already used, so a captured template and
  a hand-edited one cannot disagree.
- The Item 1a level is **not** the CUI marking. A template marked CUI is still
  offered at every clearance level; the two were never the same question.

Nothing was removed to do this. Task orders and their coverage, source
provenance and revision tracking, and duplicate detection all work exactly as
they did; the matching is layered on top of the repository rather than
replacing it.

1473 assertions pass; both builds pass the native-browser smoke test.

## v2.12.0 — 23 October 2026

Tool version 2.158. The Argon prototype rebuilt on v2.11.0. Argon branched
from the shipped v2.11.0 and drifted; its good ideas were reimplemented here
against the real tree, with its regressions left behind.

- **The flat PDF writer is gone.** DD254_BASE_B64 (733 KB of base64), the
  DD254Export module and exportOfficial254 are removed, not dormant; the build
  drops 762 KB. The dynamic XFA form is the only official export. Note that an
  XFA form cannot be digitally signed in the free Adobe Reader without Reader
  Extensions usage rights, so signing needs Acrobat.
- **The Item 13 bold/underline toolbar is gone.** Item 13 is plain text, and a
  paste now arrives as its text rather than carrying Word markup.
- **The issuance e-mail names what travels with the form.** The prepared
  message carries a manifest of every required attachment, deduplicated across
  the records in that audience group. Too long for the link means the body is
  dropped whole rather than truncated, and said so; Copy Attachments is always
  there. The bulk window shows each group’s documents in that group’s panel.
- **Template attachments are one name per box.** attText is still what is
  stored, so CSV and legacy templates are untouched.
- **Copying asks what the copy is.** One dialog: Original or Solicitation, with
  the requester, contract, order and Security Manager pre-filled. A matching
  template never overwrites copied language, and Item 3 starts empty.
- **The standalone task-order box is derived, never stored.** It follows the
  order’s coverage, so a template cannot tick it on an order that follows the
  prime and an order with its own DD-254 always gets it.
- **Standard language goes top or bottom**, chosen in Settings, and top-placed
  language stays above every Item 10/11 section. The classified mailing address
  stays last either way.
- **The standing Item 13 sentence is editable** in Settings, defaulting to the
  sentence it has always written. Everything else the tool writes into Item 13
  is derived from the form and stays fixed — see the new fixed-text inventory.
- **Purchase and bids language are different sets.** A solicitation is offered
  bids wording, an award purchase wording, and an entry written before this
  existed counts as either rather than vanishing from solicitations.
- **A collapsible language banner** sits beside the form carrying what this
  DD-254 may actually use. Closed by default; never printed.
- **Template caveats are chosen at intake and withdrawn on untick.** An edited
  caveat is left alone and said out loud rather than half-deleted. A caveat can
  be flagged to arrive pre-ticked.
- **An optional acquisition caveat engine**, off by default. On, it asks what is
  being bought and works out 11c against 11d, the COMSEC and OPSEC
  flow-throughs and whether a classified mailing address is required. It
  advises; nothing changes until you apply it.

1460 assertions pass; both builds pass the native-browser smoke test.

## v2.11.0 — 19 October 2026

Tool version 2.157. Owner decision of 17 October 2026. The issuance e-mail now
separates the people a DD-254 has to reach from the people an office chooses to
copy. The first group is fixed. The second is a setting, and it starts empty.

- The **To** line is everyone the DD-254 has to reach, and is not configurable:
  the requestor, the Item 7 FSO of the receiving facility, every Item 8
  performance-location FSO, the cognizant security office, and anyone written
  into Block 18f. Duplicates are removed across both lines.
- **Manage → Settings** gains *Who is copied on an issuance*: the **Security
  Manager** and the **Item 6 FSO**, the two the tool works out for itself. Each
  is a checkbox, the choice applies to every DD-254, and **both start switched
  off**, so on upgrade those two recipients stop being e-mailed until somebody
  turns them on.
- FSOs you type into the FSO box by hand, and Item 18 managers you add with
  **Add to CC**, are **not** settings and are always copied. You chose those on
  the form itself, for that DD-254; a global preference able to discard them
  quietly would make the button you just clicked do nothing.
- **A DD-254 can no longer be issued while a required recipient has no address.**
  The block names each one, and names a performance site by its location rather
  than as "an Item 8 FSO". It is a stop rather than a prompt because there is
  nothing to weigh: the other issuance questions ask you to judge something,
  this one reports an address that has not been written down. A requirement only
  applies where the form asks for it, so an Item 7 naming no subcontractor is
  not a gap and a prime DD-254 is unaffected. Bulk issuance reads the same rule,
  so no record is issuable one way and not the other.
- Block 18f is required once the box is ticked. Somebody is written in that box
  because they need the form.
- The issuance window and the bulk issuance window each state the rule they
  follow and name the roles your office copies, instead of describing a split
  that is no longer the one in force.
- Full Backup now carries your settings, beside the audit log and outside the
  checksummed body, so the file version is unchanged and older backups still
  verify exactly as they did. A restore offers them and applies them only if you
  accept; declining restores templates, drafts and history and leaves your own
  settings alone.
- The Item 6 facility FSO moved from CC to To in v2.10.0. It now leaves the
  issuance e-mail altogether unless you choose to copy it.

## v2.10.0 - 9 October 2026

Tool version 2.156. Owner specification of 9 October 2026: requester intake,
solicitation intake, template matching at creation, work identifiers and the
Security Manager. Full Backup schema moves to version 5; version 4 files still
restore.

- Creating a Solicitation or an Original opens one Create DD-254 Workspace
  dialog: requester first name, last name and e-mail; prime contract or vehicle;
  an optional task order, BPA, call or effort number; and a Security Manager.
  An Original also requires Block 2b -- the subcontract number, or N/A. A
  Solicitation also requires Block 2c and its due date, the unnumbered field
  beside it. Nothing is created while a required field is empty, and the
  message sits beside the field it is about.
- A Requester Repository under Manage holds the people DD-254s are prepared
  for, with a count of how many of theirs have been issued. That count is what
  makes an automatic e-mail safe: a name typed once proves nothing, a name on
  an issued DD-254 has been through the process with that address. Typing a
  known name fills the e-mail, never over one already typed; two people of the
  same name are shown and never chosen between. Requester details are
  snapshotted onto the draft, so editing the repository changes what the next
  DD-254 is offered and never rewrites one already made. The legacy
  requestedBy e-mail is kept and still drives filters, issuance and old backups.
- Identifiers typed at intake are matched against the Contract Type and DD-254
  Template Language repositories. An exact task-order match beats a prime-only
  one; a prime match counts only against a template carrying no task order.
  One match is named before creation and applied whole, with its selections,
  language, attachments and Security Manager. Two matches are never chosen
  between, and a partial match is a suggestion that is never applied. What the
  operator typed always wins over what a template carries.
- A DD-254 records which numbers identify it, and is shown by the lowest that
  applies: the task order, else the contract, else the solicitation. The prime
  stays beside the order rather than being replaced. The dashboard search reads
  the requester name and those identifiers as well as the title.
- The Security Manager is snapshotted onto each draft and is what issuance
  reads, so a later repository edit cannot alter an issued record. A draft made
  before this existed is backfilled only from an unambiguous template. The
  issuance screen lists the manager immediately below the requester and warns
  prominently when none is assigned rather than omitting the row.
- The issuance To line is the requester, then the Security Manager, then the
  Item 6, 7 and 8 FSOs; CSOs, additional FSOs, Item 18 managers and checked
  Item 18f addresses are CC. This moves the Item 6 facility FSO from CC to To.
  Duplicates are removed across both lines and To wins. Individual and bulk
  issuance behave identically, and bulk audiences stay isolated.
- Full Backup is version 5 and carries the requester repository. A version-4
  file restores unchanged; it simply carries no requesters.

## v2.9.1 - 7 October 2026

Tool version 2.155. One owner request. No storage format change.

- The Standard Language panel on the form listed the whole library on every
  DD-254, so the entry this contract called for was read past everything
  written for other programmes. It now lists what this DD-254 calls for: the
  entries written for its programme and its Item 1a level, which are the same
  two things the automatic insertion matches on, so the panel and the insertion
  can no longer disagree about what fits.
- Narrowing is not hiding. A "Show all" link opens the rest, and comes back,
  because an entry carrying no programme or a different level is sometimes the
  one needed and a panel that cannot reach it is one people work around.
- Before the form says enough to narrow by -- no template applied, or Item 1a
  still empty -- every entry is listed, with one line naming what would narrow
  it. A programme with nothing written at that level says so rather than
  showing an empty panel.
- Each row shows the programme and level it is written for, so what the filter
  is doing is visible rather than implied.
- Inserting is unchanged, and so is the Settings entry: Optional is still a
  library you insert from, Mandatory still inserts the single matching entry.

## v2.9.0 - 7 October 2026

Tool version 2.154. Three owner reports of 6 October 2026. Standard Language
entries gain two optional fields; no other storage format change.

- Fixed: the form's template picker listed only orders carrying their own
  DD-254, so an order that follows the prime could not be found by its own
  number at all and the preparer had to remember which prime covered it --
  which is the one thing the picker exists to avoid. Every saved order is now
  listed under its own number. One that follows the prime resolves to the
  prime's template and says which template that is, because the preparer
  searched for an order number and is about to insert something filed under a
  contract number. A prime template stays listed as itself as well; an order
  with no prime template saved yet is shown but cannot be chosen.
- Task orders can be deleted. The delete removes the order identity and its
  link to a saved DD-254. It keeps the order-specific template, which is
  language somebody wrote and may be the only copy, and it keeps any DD-254
  already created from the order, which exists and carries its own immutable
  source snapshot. The confirmation names what goes and what stays.
- Coverage can be changed after creation: an order can be moved from its own
  DD-254 to following the prime, or the other way. v2.4.1 removed this because
  switching silently re-pointed a saved source at language written for a
  different scope. It returns with that problem addressed rather than
  reintroduced: the order drops to "source needs review" and ctOrderStart
  refuses until that is answered. Moving to its own DD-254 seeds an editable
  template from the prime's language, carrying this order number; the prime
  template is not touched. Moving to the prime keeps the order-specific
  template in the library, unbound.
- A new Solicitation or Original asks for the person, the prime contract
  number, an optional subcontract number and an e-mail, instead of a free-text
  title box that got whatever was typed -- so the same contract could arrive
  under three different names depending on the day. The name is composed as
  "Jane Doe - N00178-24-D-1234", with any subcontract number after it, and the
  composed name is editable before it is accepted. The answers are not only a
  name: the prime number is written to Item 2a, the subcontract number to Item
  2b and the e-mail to the requestor, so none of them is typed twice. Name,
  contract and e-mail are required and the e-mail is checked for shape.
- The pencil opens the same fields rather than a free-text title, on the card
  and in the form bar, and recomposes the name from them. An Issued, Cancelled
  or Skipped DD-254 can still be renamed -- a name is not a statement about
  what went out -- but its Items 2a and 2b are shown without being editable.
- The dashboard card gains a DD-254 template picker beside its contract type
  one, and both are now searchable. A library runs to hundreds or thousands of
  entries, which a dropdown cannot be scrolled through, so each is a type-ahead:
  type part of a contract or order number and the list narrows. The template
  picker lists task orders under their own number, and one that follows its
  prime resolves to the prime template. Choosing applies that language to the
  card's DD-254 through the same path the contract type already used, asking
  first if Item 13 has text and refusing on an Issued, Cancelled or Skipped
  record. The form's picker and the card's read one list, so neither can be
  right while the other is wrong. A typed name that matches nothing applies
  nothing and says so.
- Standard language is inserted automatically instead of being asked about.
  The programme comes from the language applied to the DD-254 -- which is in
  turn filled from the Security Manager template -- and the level from Item 1a,
  so a CONFIDENTIAL DD-254 on a programme with a CONFIDENTIAL entry gets that
  entry without anyone choosing it. Only when the answer is unambiguous: two
  matching entries is a judgement the library has not expressed, so the
  blocking error stands and names both. The creation-time chooser added in
  v2.8.0 is gone -- at creation Item 1a is empty and the programme unknown, so
  it could only ask the preparer to describe the form they were about to fill
  in.
- The auto-insert verifies that the text actually landed in Item 13 before
  reporting success, and reads the library once so the entry it chose is the
  entry it inserts. The first cut did neither: slAll() deserialises afresh on
  every call, so an index taken across two calls was always -1, and the
  function reported an insert that never happened.

## v2.8.0 - 6 October 2026

Tool version 2.153. Three owner reports of 6 October 2026: a copy that carried
the original's workflow, a Contract Type picker with nothing behind it, and the
standard-language work that had not been built. No storage format change;
Standard Language entries gain two optional fields.

- Fixed: copying a DD-254 carried its workflow across. A copy of a blocked
  DD-254 arrived holding the original's holds -- raised against the original and
  dated before the copy existed -- together with its distribution record and its
  countersignature, so a record nothing had happened to showed open holds and
  stalled a queue it had never been in. Status, holds, distribution record,
  countersignature, issue date, review date and the validation override now stay
  with the DD-254 they happened to, which is the rule a spawned Original,
  Revision or Final has always followed. The copy carries the form and the NISS
  verification; Copy also carries the notes and to-dos, Copy the form only
  leaves them on the original.
- A copy reconciles its own approval holds after the reset. If the copy's own
  Item 10, 11 or 14 boxes call for GCA approval it raises its own hold, dated
  the day of the copy, exactly as a workflow reset does. Starting clean is not a
  way past a GCA gate -- it is only a way of not inheriting someone else's.
- The copy dialog said "Full copy -- everything comes across, including holds,
  distribution and countersignature" while the code it ran cleared the notes and
  the to-dos. Both halves of that were wrong. The choices are now Copy and Copy
  the form only, and the dialog states that the workflow stays with the original.
- Workflow actions bumped off the deprecated Node 20 runtime: checkout v4 to v7,
  setup-node v4 to v7, setup-python v5 to v7, attest-build-provenance v2 to v4.
- The SBOM, the rule catalog and the ISSM brief are attached to the release. The
  brief promised reviewers both derived documents and no release carried either;
  its version and stated file size are now checked against the build.

## v2.7.1 - 5 October 2026

Tool version 2.151. Two corrections and a verification fix. No storage format
change.

- Fixed: a task order carrying its own DD-254 could not be found in the form's
  template picker. Orders are kept in their own store and the picker read only
  the template store, so they were absent entirely. Own-coverage orders are now
  listed under their own identity -- prime contract, order number and order type
  -- and choosing one selects the template bound to it. The bound template is
  not listed a second time, and an order whose source still needs review is
  shown but cannot be chosen, because there is nothing to apply yet.
- Corrected: box 11j attributed the Item 14 obligation to DoDD 5205.02E. The
  requirement comes from the DD Form 254 Instructions, Item 11j(1), which states
  that if 11j is checked then Item 14 must be marked YES with the additional
  requirements given there or in an attachment, the pertinent contract clauses
  identified, and clarifying guidance added to Item 13. DoDD 5205.02E is the DoD
  OPSEC programme directive and is named as such; it is not what obliges Item 14.
  The rule the tool enforces is unchanged -- only the authority behind it.
- `browser_smoke.js` reports why a browser would not start. Chrome's stderr was
  captured and discarded, so a failure to launch said only "timeout waiting for
  Chrome DevTools port" -- the symptom, never the cause. It now names the
  browser, whether the sandbox was dropped, and what Chrome said. The browser
  path can be set with `DD254_BROWSER_PATH`, and `DD254_BROWSER_CI=1` drops the
  sandbox, which a hosted runner requires and a local run does not.

- The Contract Type repository had a security-manager box with no picker behind
  it. Both the manager list and the programme list were rendered only for the
  DD-254 Template Language repository, so on Contract Type each was a plain text
  field. Both repositories now offer both pickers.
- Programme options are taken from the Security Manager templates rather than
  from whatever has already been typed into the repository being edited. A
  programme already recorded on a template stays in the list, so an entry made
  before its manager existed does not drop out. Standard Language entries offer
  the same list.
- Settings: Standard language, Optional or Mandatory, Optional being the
  previous behaviour. Mandatory offers a new DD-254 the library entry matching
  its programme and Item 1a level, and blocks any DD-254 whose Item 13 carries
  none of the library wording. Presence in Item 13 is what is checked, so
  deleting the paragraph removes it; the rule is stated once and read by both
  the status gate and the issue checklist. The offer can be declined, which
  leaves the blocking error standing, and the finding can be set aside with a
  written reason like any other.
- Standard Language entries carry an optional programme and Item 1a level, which
  is what makes the right entry findable. Blank means any.

## v2.7.2 (not released separately; carried by v2.8.0)
## v2.7.0 - 5 October 2026

Tool version 2.150. Contract types are chosen when they are wanted, not asked
about on every DD Form 254. Owner request, 5 October 2026. No storage format
change.

- Creating a solicitation or an Original no longer opens a contract-type
  chooser. Nearly every contract is an ordinary FAR-based one with no contract
  type, so the question was spending everyone's attention on a minority case -
  and a prompt that is nearly always answered "no" is one people learn to
  dismiss without reading, which is worse than not asking at all.
- Contract vehicles now have their own **Contract Type** picker in the Checklist
  and Templates panel, above DD-254 Template Language and Standard Language: the
  same search-and-apply motion already used for every other library.
- Applying from the picker goes through the same path as the dashboard card, so
  it still asks before overwriting Item 13, records the contract type on the
  draft and writes the audit entry. One apply path, not two.

## v2.6.0 - 5 October 2026

Tool version 2.149. Three owner requests of 5 October 2026. No storage format
change.

- Every DD Form 254 now carries "Please direct all questions to the prime
  contractor." in Item 13, immediately above the classified mailing addresses.
  An **issued** DD-254 is never rewritten: it is the record of what was sent.
  Cancelled and Skipped are closed the same way, and a record that moves back to
  Draft, Ready to sign or Blocked gains the line the next time it is opened.
  The line is excluded from the revision-summary comparison, so a Revision does
  not report Item 13 as revised because of text the tool maintains.
  It is written as part of the same managed region as those addresses, so it
  cannot drift away from them, and it is added to an existing draft when that
  draft is opened. A draft written before this release keeps exactly one copy of
  its addresses: the adopt step recognises the older block and replaces it
  rather than leaving it behind.
- Contract Type templates gain the **Program** field that DD-254 Template
  Language entries already had. Assigning a security manager fills it from that
  manager's own programme. The security-manager link itself already existed on
  these rows and already joins the e-mail distribution on CC; only the field was
  missing.
- Fixed: applying a template that carried a task order force-ticked "This
  outgoing DD Form 254 is specific to the order above", so Block 2a exported as
  "CONTRACT | Task Order NNNN" even for an order covered by the prime's DD-254.
  A template that records no choice no longer makes one; one that records the
  choice is honoured as before.

## v2.5.0 - 5 October 2026

Tool version 2.148. Contract authority and Item 16 in the Contracting Officer
review packages. Selected from the FSO and contracting officer roadmap review
(owner, 5 October 2026). No change to the form, its validation or storage.

- Both packages gain a **Contract authority** table: each Item 2 number in its
  own right, the issuance stage, and the security classification guides cited in
  Item 13. A guide whose cited date differs from the held guide is flagged, and
  one not held in this browser is marked as such. Neither is corrected; the form
  is the record.
- Fixed: the package reported one contract number, chosen as the first of Items
  2a, 2b and 2c that was filled. On a subcontract that showed the prime number
  and hid the subcontract number, which is the one the reviewer is being asked
  about.
- A form citing no guide now says so, instead of leaving the row empty.
- The **government package only** lists Items 16a to 16f with what is entered or
  "To be completed by the GCA". Item 16 is the GCA's own block; a prime issuing a
  subcontract does not complete it and is not handed a checklist for it. The
  preparer's required set is unchanged: a blank Item 16 still raises no error.

## v2.4.1 - 2 October 2026

Tool version 2.147. Creation-only task-order coverage.

- Choose prime or task-order-specific DD254 coverage only in Add task order.
  Saved order headers show the chosen coverage without switching buttons.
- Source review and missing-template repair stay within the saved coverage.
  Existing order selections, editable templates, source history and workflows
  are retained. Older order records infer coverage from their current source.

## v2.4.0 - 2 October 2026

Tool version 2.146. Approved template-storage layout.

- Add template creates prime contracts only. New primes appear first; all
  matching contracts and orders are available by continuous scrolling.
- Add task order beneath a prime creates a Task Order, BPA or Delivery Order
  with the inherited Block 2A number. Own-order DD254s use the same complete
  editable row and block editor as prime templates.
- Use prime DD254 creates a compact linked entry without copied language.
  Switching coverage retains saved own-template edits and immutable history.
- Add an independent Program field and filter, retaining contract/order search
  and view-only sorting by newest, contract or program. Program travels in CSV.
- Duplicate warnings compare prime/order identity only, regardless of source
  revision or wording. Shared language on different contracts is not flagged.
- Remove the separate source-selection strip. Review saved versions only when
  needed, using readable DD254 block names. Existing workflow freezing remains.
- Load full block editors on demand so continuous lists remain lighter.

## v2.3.0 - 2 October 2026

Tool version 2.145. Prime contract orders and received-DD254 source links.

- Separate Task Order, BPA and Delivery Order records from received source
  templates. Every order has a parent prime and chooses a prime source,
  order-specific source or source review. Many orders share one saved version.
- Keep the existing editable rows inside collapsible prime groups. Search,
  source filters and bounded prime/source/order pages support large libraries.
- Start an Original from the selected source; preserve source name, revision,
  date and snapshot with the outgoing workflow. Reopen an existing linked draft.
- Flag changed, removed or newer sources before starting new work. Earlier
  saved versions and workflows retain their wording. Incoming source selection
  does not choose the outgoing order-specific checkbox.
- Capture order identity/type independently of the outgoing selection. Index
  legacy order-specific templates idempotently without removing source rows.
- Preserve order links and source history in Full Backup, template packs and
  language JSON. CSV exports source rows only. Prevent duplicate prime/order
  identities and conflicting immutable-source imports.
- Bound duplicate comparisons for large source libraries while preserving
  inline flags/comparison. Legitimate order references are not source duplicates.

## v2.2.0 - 1 October 2026

Tool version 2.144. Recipient and template workflow improvements.

- Performance-location and subcontractor FSOs join the requestor on To.
  Facility FSOs, CSOs, security/program managers, additional manual FSOs and
  checked Item 18f addresses appear on CC. To takes precedence when an address
  has several roles. Item 18 selects additional managers from Security Managers;
  assigned and added manager snapshots survive draft save/open and library deletion.
- Save this language template at Item 18 saves a named DD-254 language entry
  without leaving the workflow, with contract/order metadata and a duplicate warning.
- Whole-template application replaces supported sections including blanks,
  unchecked boxes and cleared radio selections. Missing legacy sections remain
  untouched. Previous-template automatic language is suppressed during replacement.
- The existing repository rows gain prime/task-order filters, optional grouping,
  duplicate-only filtering and inline comparison. Duplicate detection ignores
  names and IDs, distinguishes shared language and source conflicts, and never
  merges or deletes records automatically. Capture preserves contract metadata.
- Includes the attachment and document-marking fixes prepared for v2.1.2.

## v2.1.2 - 24 September 2026

Tool version 2.143. Two owner reports, 24 September 2026.

- Fixed: required attachments recorded on a **Contract Type** template were
  listed on the form but missing from the ready-to-issue pop-up. The form merged
  both template sources; the pop-up read only the DD-254 Template Language entry
  and never looked at the Contract Type template the draft was built from. Both
  now derive from one function, `dd254AttFromTemplates`, so they cannot disagree
  again. Attachments named by both sources are listed once.
- The pop-up no longer says the contract involves CUI. That dialog is about
  sending the document, and the only thing that changes how the document is sent
  is the marking on it. The marked-CUI encryption warning is unchanged, and
  Item 10j/11l still raises its warning on the form, where the preparer can act
  on it by writing Item 13.

No storage format change.

## v2.1.1 - 23 September 2026

Tool version 2.142. Fixed: the certifying official linked to a facility reached
Item 17 only while a facility template was being applied by CAGE. A draft whose
Item 6 was typed, restored from storage or copied from its parent never goes
through that step, so Item 17 stayed blank through the ordinary workflow — the
case the feature was asked for. Owner report, 23 September 2026.

- Item 17 is now also read back from the CAGE standing in Item 6b: when a draft
  is opened, and when that field is committed. `facCertSync` resolves the
  facility, then the official linked to it.
- The lookup is exact, unlike the prefix match the Item 6 CAGE filter uses, so a
  half-typed code cannot pull in a neighbouring facility.
- Item 17 is filled only when every one of its fields is empty. Filling the empty
  ones field by field was tried first and was worse: a preparer who had typed
  another name into 17a got the facility official's title and telephone number
  beside it, which is two people in one certification block.
- Applying a facility template by CAGE still replaces Item 17 outright. That is
  an explicit instruction to use that facility, not a read-back.

## v2.1.0 - 22 September 2026

Tool version 2.141. A facility template can name the certifying official who
signs Item 17 for it. Owner request (22 September 2026). No storage format
change: the link is an optional certLabel/certSnap pair on a facility entry,
the same shape the 6c CSO link has used.

- The facility editor row gains a second dropdown, listing the Certifying
  Officials library. dashTplFacCert stores the chosen label and a snapshot.
- Applying a facility template by CAGE now also fills Item 17a, 17b, 17c, 17e,
  17f and 17g from the linked official. A facility with no linked official
  leaves Item 17 exactly as it was; it does not blank it.
- The link is resolved against the library on every use, so correcting an
  official reaches every facility that names them. The snapshot answers only
  when the library no longer holds that label.
- The facility spreadsheet export and upload carry a Certifier Link column.
  Full Backup and template import/export already carried the whole entry.

Item 17 certifies the security requirements of the activity issuing the form,
which is the facility named in Item 6, so the pairing belongs to the facility.
The tool records who certifies; it does not assert that they signed.

## v2.0.3 - 18 September 2026

Tool version 2.140. The release label is the product name (owner request, 18
September 2026): the window title, the form header (`releaseLabel`) and the release
line of the Contracting Officer review packages read "DD254 Interactive vX.Y.Z"
instead of an internal codename. The documentation, release assessments, check
script (`check_manifest.py` title and literal checks), smoke test and regression
suite use the same name. No behaviour, validation, form or storage change. Archived
builds of earlier releases are unchanged: their bytes are attested.

## v2.0.2 - 18 September 2026

Tool version 2.139. Owner requests and decisions (18 September 2026): link each
Security Classification Guide to contracts chosen from the DD-254 Template Language
library, and surface linked guides on the form; a Settings choice, off by default,
that makes the reason optional for set-aside, Blocked and Cancel, still logging the
action as "No reason given". No storage format change: the link is an optional
`contracts` field on a guide.

- SCG editor rows gain a "Contracts" line (`scgLinkHtml`): a select of DD-254
  Template Language entries (label and prime contract), chips for linked ones with
  an unlink button. `scgLink`/`scgUnlink` store template `ioId`s in `contracts` and
  save; the field is removed when the last link goes. A link to a template not in
  this browser is shown as such. Library search also matches linked contracts.
- `scgRenderPanel` orders guides linked to the open draft's contract first and
  marks them "Linked to this contract". `scgDraftContracts` matches the applied
  template (`DD254_CT_APPLIED`) or Item 2a against a template's prime contract,
  ignoring case, spaces and hyphens. Citing is unchanged.
- Settings: "Reasons for set-aside, Blocked and Cancel", Required (default) or
  Optional, stored as `dd254_reasons_optional`. Changing it writes a
  `setting-changed` audit entry. When optional, `dismissAdd`, `dashHoldPrompt` and
  `dashCancelPrompt` accept a blank reason and record `REASON_NONE` ("No reason
  given"); the audit detail adds "(reasons optional in Settings)". Dialog wording
  says the reason is optional. Required mode is unchanged, and its refusal now
  mentions the setting.

## v2.0.1 - 15 September 2026

Tool version 2.138. Item 3 on spawned Revisions and Finals, following the DD Form 254
Instructions: Item 3a's original date "will not change and will continue to show on
any subsequent revisions"; Item 3b gives "a sequential number to each revision"; a
Final enters the original date in 3a (3c(2)). Owner report and decisions (15
September 2026): a changed 3a is a blocking error; numbering restarts per issuance;
the next number is the highest non-cancelled one plus one; an award Original spawned
from a Solicitation clears 3a. No storage format change.

- Fixed: both exports printed the 3a date only when 3a was marked, so the official
  and flattened PDFs of a Revision or Final had an empty 3a. They now print it for
  3a, 3b and 3c; only one box is marked.
- `run()` adds, on 3b and 3c: 3a required; 3a must equal the date on the issuance's
  Original (or Solicitation), compared as digits; on 3b, the revision number required
  and a whole number (`/^[1-9]\d*$/`). Messages carry digits only.
- `dashIssuanceOrigin(rec)` walks the stored parents to the Original or Solicitation
  and is attached to `DD254_PARENT.origin` by `dashOpen` and `dashRecountDrafts`, so
  an open draft and a recount count the same findings. The rule comes from the
  Original, not from an intermediate Revision.
- `dashSpawn`: Revisions and Finals copy 3a from the issuance start
  (`dashIssuanceStartIn`); a Revision's number is one more than the highest held by a
  non-cancelled Revision of the same issuance (`dashRevNumberOf`), never below its
  branch depth, so siblings no longer share a number and an award's Revisions no
  longer count the solicitation's. An Original clears 3a.
- The Preparer's Worksheet shows the original date with 3b and 3c and lists a missing
  3a and a non-numeric revision number. Form hints updated; the revision number field
  opens a numeric keypad.

## v2.0.0 - 15 September 2026

Tool version 2.137. Restore merges templates instead of replacing them (roadmap item
4.3), the first release of the v2.0 horizon. Owner decisions (15 September 2026):
v2.0 is 4.1 persistent storage, 4.3 merge on restore and 4.4 approval package; 4.1
was then skipped, because Chrome refuses persistent storage to a file opened from
disk, which is how the tool is run. The major version marks the change to what a
restore does to existing data. No validation rule, official PDF field or storage
format change; backups from earlier releases restore unchanged.

- `fullRestore` now only reads the file; `fullRestoreData(data)` does the work. The
  count and SHA-256 checks run first, unchanged. Each library is then planned with
  `tplPackPlan`, the colleague-import planner, and shown in `tplPackPreview` with
  `mode:'restore'`: updates read "returned to the backup's version", every changed
  library starts ticked (the Facility and Performance defaults for colleague packs do
  not apply to your own backup), and the dialog states that nothing is removed.
- Restoring applies `tplPackApply` to the ticked libraries. Templates matched by
  identifier take the backup's content; templates only in the backup are added; a
  same-name template of different lineage is kept alongside, renamed; templates not
  in the backup are kept.
- Replace all is a separate button. It asks for confirmation, then runs
  `fullBackup()` and replaces nothing unless that backup is confirmed saved. Each
  replaced list gets an undo copy.
- The audit entry `full-restore` records `merge:` with per-library counts, or
  `replace-all:`. Drafts and the audit-log merge are unchanged.
- Fixed: `tplPackApply` saved its undo copy as a bare list, but `tplIoUndo` reads
  `{ts,data}`, so **Undo last change** after a colleague import emptied the library.
  The writer now saves `{ts,data}`; `tplIoUndo` also accepts a bare list left by an
  earlier build and refuses, changing nothing, if the copy cannot be read.
- Fixed: `PACK_LABEL` had no entry for the Security Classification Guides library
  added in v1.15.2, so previews labelled it "undefined".
- The checksum refusal no longer says restoring would replace template lists.
- Four existing assertions that read `String(fullRestore)` now also read
  `fullRestoreData`, where the checks moved.

Not done: 4.1 persistent storage (skipped, above); 4.4 approval package is the next
release.

## v1.16.0 - 15 September 2026

Tool version 2.136. Separate review packages for government and prime audiences
(roadmap item 3.1), the first release of the v1.16 contracting-officer readiness
horizon. Owner decisions (15 September 2026): chosen automatically from Item 2b or
7a and confirmable; order 3.1, 3.3, 3.5; 3.4 (NCCS) dropped; 3.2 (CMMC) waits for
approved library text. No validation rule, official PDF field or storage change,
and no action wording changed.

- `exportCOPrep` becomes `coPackageModel(audience)` with an HTML view
  (`coPackageHtml`) and a PDF edition (`coPackagePdfBytes`, `coPackagePdf`).
  Government-only: the GCA biennial review line, the solicitation-to-award line and
  the contract clause applicability review. Prime-only: the SUBCONTRACT lines, the
  SAP subcontract signature, SAP and IR&D subcontract notices, the flow-down ceiling,
  the Subcontract Flow-Down section, the Item 17e row, the 18b warning and a
  Subcontractor (7a/7b) summary row. Every other line is in both, unchanged.
- `coPackageAudienceAuto` picks the prime review when Item 2b or 7a is filled.
  The export menu entry opens `coPackageExport`, which states the automatic choice
  and offers view or PDF for either audience.
- Both editions name the audience, draft title, contract number, stage (from Item
  3), release and the form marking; the PDF repeats marking, identity and
  "Review aid, not the DD Form 254 | release | generated | Page n of N" on every page
  and writes a `co-package-exported` audit entry.
- Two existing tests were pointed at the new functions on purpose: the 5205.07 gate
  scan now covers the package functions and accepts the model's `sapSub` gate, and
  the stylesheet test reads the `coPackageHtml` template.

Not done: the "authority baseline as of" date on each page waits for the rule
catalog (roadmap 3.5); the PDF uses standard fonts, so emoji in the on-screen view
are omitted from the PDF.

## v1.15.7 - 15 September 2026

Tool version 2.135. Authority attribution correction; no behaviour, validation rule,
official PDF field or storage change.

- The manual (3.14) credited the dashboard's biennial review clock to DoDI 5220.22.
  The owner distinguished the two obligations: DoD policy requires the GCA to review
  a DD Form 254's security classification requirements at least biennially during
  performance, a government duty; the DD Form 254 Instructions, Item 3b(3), call for
  the biennial review of revisions, which is what the clock implements; contractors
  are bound by 32 CFR Part 117 and the instructions. In the approved library DoDI
  5220.22 is cancelled by DoDI 5220.31 (2023-05-09) and the GCA requirement is DoDM
  5220.32 Volume 1 (Change 2, 2021-12-10), paragraph 6.3.g.
- Manual 3.14 now cites Item 3b(3) for the clock and adds a note on the GCA's
  separate duty. The Contracting Officer package line on the GCA review now cites
  DoDM 5220.32 Volume 1, paragraph 6.3.g, and says it is separate from Item 3b(3).

## v1.15.6 - 15 September 2026

Tool version 2.134. Final-due prompt and demonstration portfolio (roadmap items 2.5
and 2.6), completing the v1.15 horizon. Owner decisions: count down to both the
end of performance and the close of the two-year retention window; keep the date
on the dashboard card only; seed the demo when the dashboard is empty. No form
field, validation rule, official PDF field or XFA data changed.

- Authority checked in the approved library first: 32 CFR 117.13(d)(5) (return at
  completion; copies for two years unless the GCA advises otherwise; a Final with
  disposition instructions for a continuing need), 117.15(j) and 117.17(c)
  (subcontract retention requested through the prime, which issues the Final). The
  roadmap's "retention clock starts once a Final exists" was corrected: the clock
  starts at completion.
- A tool-only `popEnd` date on the dashboard record, set from the open card
  (`dashSetPopEnd`, audited). It is never in the workspace, so it cannot print,
  reach XFA data, Compare or the revision summary.
- `dashPopClock` and `dashPopBadge`: before the end date, then until end + 2 years,
  escalating at 120, 60 and 30 days; red once the window has closed. Shown on the
  newest Original or Revision only; a Final in the chain (`dashChainHasFinal`), a
  superseded card, a Solicitation, a Final, Cancelled and Skipped clear it.
- `dashPopIcs`: a calendar file with both dates and reminders at 120, 60 and 30
  days. The portfolio CSV gains a Performance End column after Review Date.
- Demo: `demo_seed.html` seeds an empty dashboard with twelve fictitious DD-254s,
  titled "(example)", dated relative to today: a Solicitation skipped to an
  Original, an Original with Revision 1 (review date) and a Draft Revision 2, a
  SAP subcontract Blocked on the Program Security Officer approval hold, a
  bulk-issued pair, a subcontract Final with its disposition clock, one Ready to
  sign and one Cancelled. Each record's error and warning counts are written with
  it; seeding never runs a recount, because a recount drives the live form (the
  verify workflow caught that race against the browser smoke test). The suite
  recounts the examples and fails if a written count is no longer correct.

- Fixed: `dashRenderCards` backfilled a missing `stage` and migrated "Awaiting info"
  by writing back the copy it had read for display, so a note or edit saved in
  between was lost. It now uses `draftPatch`, which reads and writes the stored
  record in one transaction. Found when the demo seed rendered the dashboard during
  the browser smoke test's note flush.

Not done: the end date is entered by hand; the tool does not read it from the
contract.

## v1.15.5 - 14 September 2026

Tool version 2.133. Countersignature badge, SAP lineage, dialog layout and revision
summary baseline. Owner decisions: badge for SAP subcontracts only; a SAP flag that
differs between issuances is an error; correct the Item 17 help text; release now
as v1.15.5; Redraft may choose its baseline. No official PDF field changed.

- The dashboard countersignature badge keyed on `r.parentId||_sapSub`, so every
  spawned Original, Revision or Final showed "no countersignature", including
  Revisions of prime contracts. It now keys on `dashSapSub` alone (SAP flag with
  Item 2b or 7a), on every issuance. DoDM 5205.07 section 10.1.d: subcontractor
  DD Form 254s must be signed by the subcontractor; the DD Form 254 instructions
  require only the certifying official's signature (Item 17). Recorded
  countersignatures stay in the record and the portfolio CSV.
- A contract is SAP or non-SAP for its whole life: `sapLineageIssue` raises a
  blocking error when a spawned issuance's SAP flag differs from its parent.
  `dashParentContext` builds the parent context for both `dashOpen` and
  `dashRecountDrafts`, so recounts count parent-dependent findings (this error,
  the POC-only warning) exactly as an open draft does.
- Item 17 help text corrected: the subcontractor signature applies to SAP
  subcontract forms. The Preparer's Worksheet now treats a SAP subcontractor named
  only in Item 7a as a SAP subcontract, matching `S.sapSub` and the CO package.
- Fixed: `.ui-modal-box` had no height limit, so a long `uiConfirm` (the Item 13
  missing-language review) pushed OK and Cancel below the window. Dialogs now cap
  at the window height, the message scrolls, and the buttons stay visible.
- Revision summary baseline: with more than one earlier issuance, Redraft asks
  which to compare with (`rsumChain`, `uiChoice`), stored as `rsumBaseId` and
  restored on open and recount (`rsumLoadBase`). The POC-only warning still uses the
  spawned-from issuance. A spawned child does not inherit the choice.

Not done: the SAP flag is not locked on spawned issuances (the error flags a
difference instead).

## v1.15.4 - 14 September 2026

Tool version 2.132. Revision summary in Item 13, a point-of-contact-only warning,
and a flow-down fix. Design choices were made by the owner: kept up to date until
edited by hand, short values inline, warn on POC-only revisions, fix flow-down in
this release. No official PDF field or export format changed.

- A Revision spawned with dashSpawn is flagged (`rsumPending`); on first open the
  tool writes a summary region into Item 13 directly below the supported-effort
  line (`rsumProposeOnOpen`, `rsumInsert`, `i13SupOffset`). It compares every
  printed field (the collect254Data set, less Item 3 bookkeeping) with the cached
  parent workspace (`rsumText`), naming Item 13 changes by Reference section.
- The region follows the rule of the other Item 13 regions: identified by the exact
  text last written (`RSUM_LAST`), rewritten at the top of run() while intact
  (`rsumSync`), left alone once edited by hand, deferred while Item 13 has focus.
  Redraft and Remove sit above Item 13; Remove is the exact inverse of the insert.
  `i13HeadOffset` now skips the summary, so top-of-Item-13 inserts go below it.
- Spawning the next Revision or a Final drops the inherited summary (`rsumStripAny`).
- A Revision whose only changes are in Items 16d-16f or 17a-17g raises a warning
  citing the instructions (`rsumFindings`); never an error.
- Fixed: `flowIssuesLive` and the dashboard "exceeds prime" chip compared every
  spawned child with its parent as prime and subcontract. Every parent the tool
  creates is an earlier issuance of the same contract (`dashParentIsIssuance`), so
  a Revision raising Item 1a or 1b was blocked in error. The ceiling still applies
  to a parent that is not an issuance.
- Fixed: a recount cleared the cached parent of the draft left open.

Not done: the summary is not run during a recount; a parent edited after the
Revision was last saved makes the stored summary read as hand-edited (Redraft
restores it); the dashboard still shows the subcontractor countersignature badge on
every spawned child.

## v1.15.3 - 14 September 2026

Tool version 2.131. Sensitive-terms screen for Items 9 and 13. Design choices were
made by the owner: fingerprints only, warning only, Items 9 and 13. No validation
error, approval hold, export or official PDF field changed.

- Added Manage → Screening → Sensitive terms. Terms (unclassified only, up to five
  words) are normalised to lower-case words and stored in browser local storage as
  a random 128-bit salt plus salted SHA-256 fingerprints (`termsAdd`,
  `termsRemove`, `termsClear`). The words are never stored, displayed back,
  exported, backed up or shared; a term is removed by typing it again. Audit
  entries record counts only.
- Items 9 and 13 are scanned for every run of one to the list's longest word count
  and compared against the fingerprints (`termsScanText`). Matching is on whole
  words, ignoring case and punctuation. Because hashing is asynchronous, run()
  reports the last completed scan and schedules a fresh one when the text or list
  changes (`termsFindings`, `termsRescan`).
- A match is a warning naming the item but never the term, because warning text
  reaches the Preparer's Worksheet and dashboard counts. The matched phrase is shown
  only in an on-screen note under the field (`termsRenderNotes`), which a print
  stylesheet hides. Recounts do not run the screen.

Not done: fingerprints resist casual reading but not a determined guess of short
terms; the screen does not cover fields other than Items 9 and 13; lists are per
browser.

## v1.15.2 - 14 September 2026

Tool version 2.130. Security Classification Guides reference library. No
validation error, approval hold, export format or official PDF field changed; one
non-blocking warning was added.

- Added a ninth template library, Security Classification Guides (`TPL_SCG`,
  kind `scg`): unclassified title, identifier, date, issuing office, distribution
  statement and delivery (attached or forwarded under separate cover). The editor
  asks for unclassified titles only. It is in the dashboard Templates menu, Full
  Backup (`BK_KINDS`), template packs (`PACK_KINDS`) and the spreadsheet round trip
  (`TPL_IO.scg`, with dates and delivery wording normalised on import).
- Added a Security Classification Guides section to the form's Checklist &
  Templates panel. Cite prompts for optional applicable portions and adds one line
  to Item 13 in a fixed shape, after the preparer's text and above the classified
  mailing addresses and CUI block (`scgCitation`, `scgInsert`). A guide already
  cited cannot be cited twice.
- Citations are recognised from Item 13 text alone, so there is no second store.
  A citation matches a guide by whole identifier, or by whole title when the guide
  has none (`scgMatch`). When the matched guide's library date differs from the
  cited date, validation adds a warning naming both dates and the panel offers
  Update citation, which rewrites only that guide's lines and keeps their portions
  (`scgFindings`, `scgUpdate`). It is a warning, never an error.
- The attachment reminder and the distribution dialog name each cited guide
  instead of the generic Item 11c SCG line, which remains while nothing is cited.
  Reminder entries are now escaped as text.
- The DD Form 254 instructions in the approved library were checked for the
  citation content: Item 13 lists applicable SCGs with page numbers or other
  designations and all referenced documents are attached or forwarded under
  separate cover; Item 11c asks for unclassified titles or identities of guides.
- The demonstration seed adds three fictitious guides.

Tests changed deliberately: the library-count tests now expect nine libraries,
eight spreadsheet libraries and twelve side-panel sections.

Not done: citations typed by hand in another shape are not recognised, and a
guide's title or identifier changing in the library is not detected.

## v1.15.1 - 14 September 2026

Tool version 2.129. Import a received DD Form 254 as DD-254 Template Language.
By owner decision the import creates that template entry and nothing else. No
validation rule, approval hold, export or official PDF field changed.

- Added "Import received DD 254 (PDF)" to the DD-254 Template Language page only.
  It reads the XFA datasets packet of a fillable DD Form 254 with the embedded
  pdf-lib (uncompressed, Flate-compressed, or a single XDP stream) and the
  browser's XML parser (`rcv254ExtractDatasets`, `rcv254Parse`), using the same
  field names the official export writes. The government's blank form's own data
  packet is recognised, which shows the names are the form's, not only the export's.
- Mapped Items 10 and 11 (boxes and Other text), Item 12 routing, specify text and
  release authority, Item 13, Items 14 and 15, Item 16, Item 18 boxes and 18f, and
  the form's UNCLASSIFIED or CUI marking into the existing template structure.
  Item 3 sets the template source type (Original, numbered Revision, Final) and
  date; a Final raises the existing retention notice.
- A preview lists what will be imported and what will not before anything is
  saved. Confirming creates one entry named for the received form's contract number
  and source, with a new stable id. No draft, dashboard record or parent link is
  created, the prime contract number is not copied into the template, and the PDF
  is not stored. The audit log records the file name and SHA-256.
- Refused with the reason, creating nothing: a PDF with no DD Form 254 form data
  (flattened, printed, scanned or generated elsewhere), an encrypted PDF, a file
  that is not a PDF, a form with nothing in Items 10-16 or 18, a form marked above
  CUI, a file over 25 MB, and any import from a read-only tab.

Not done: Items 1-9 and 17, reviewers, signatures and file attachments are not
imported. Tested against fixtures built from the official form and the tool's own
dynamic export, not yet against a DD Form 254 filled and saved in Adobe Acrobat by
another organisation.

## v1.15.0 - 14 September 2026

Tool version 2.128. The first preparer-throughput release: three dashboard changes
requested by the owner for finding and re-issuing DD-254s. No validation rule,
approval hold, export or official PDF field changed.

- Cards show every contract number the form carries. The card line used
  `meta.contract`, which collapses Items 2a, 2b and 2c to the first one filled, so
  a subcontract card showed only its prime number. Item 2a now appears as
  "Prime", Item 2b as "Subcontract" and Item 2c as "Solicitation", each only when
  filled, beside the contractor and subcontractor CAGE (`dashCardNumbers`). A
  record with no Item 2 text still shows its stored contract number.
- Dashboard search takes terms in any order. The box matched its whole text as one
  phrase, so "5XYZ5 W911NF" found nothing unless those words were adjacent in that
  order. Each term must now appear in the same record, in any order
  (`dashSearchTerms`, `dashSearchMatches`); quoted text is an exact phrase; a term
  of four or more letters and digits also matches with punctuation ignored inside
  a single word, so a contract number matches with or without hyphens. The
  punctuation-free comparison never joins separate words. A chain still appears
  when any record in it matches. The search box says so.
- Spawning resets NISS verification. An Original from a solicitation, a Revision
  or a Final is a new issuance, but it inherited the parent's NISS record, so a
  card could show a months-old verification as current. The child now starts
  unverified; when the parent was verified, its date, verifier and stage are kept
  as `nissPrior`, the card shows "NISS re-confirm" with them in the tooltip, and
  the spawn audit entry says verification was reset. Verifying again clears the
  prompt and is audited as a re-confirmation. The parent's record is untouched.
  Copy is deliberately unchanged, and existing issuance challenges for missing
  NISS verification now apply to the new record.

Not done: fielded search syntax (such as `cage:`), and the rest of the v1.15
horizon, which ships as separate point releases.

## v1.14.1 - 14 September 2026

Tool version 2.127. A trust patch: places where the tool, its exports or its
demonstration stated something wrong or discarded something without saying so.
Five were planned; the CO Package's 2b-only SAP test and the recount snapshot
overwrite were found while fixing them. No rule, approval hold, validation gate
or official PDF field changed.

- The header named the wrong release. v1.14.0 displayed "v1.12.0",
  hand-typed into the markup beside a title and filename that said v1.14.0. The
  header now renders from a single `RELEASE_VERSION` constant, and
  `check_manifest.py` fails any build whose filename, constant, `<title>` or
  literal release strings disagree. The browser smoke test compares the rendered
  header with the filename. The OMB expiry date moved beside the OMB number it
  belongs to; it had read as the release's own expiry.
- The Preparer's Worksheet and the Contracting Officer Package mislabelled Items
  14 and 15. Both called Item 14 "Gov't Approval Required", and the worksheet
  called Item 15 "Supplemental Information"; the boxes are Additional Security
  Requirements and Inspections. Both exports now read item titles from the form
  (`formItemTitle`), as the worksheet has read Item 10 and 11 labels since v1.13.0.
- The CO Package no longer carries signature or date lines. It is marked as not
  an official document yet ended in a "CO Certification Block" with a signature
  line, and for a SAP subcontract it drew signature lines for the subcontractor
  under the Item 6 prime's name. It now lists the Item 17 certifier details, says
  to sign Item 17h and date 17i in the dynamic PDF, and for a SAP subcontract
  names the Item 7 subcontractor and says to record where the signature is held.
- The CO Package identified a SAP subcontract from Item 2b alone. A form naming
  its subcontractor only in Item 7a got no signature requirement, banner or
  section there, although the rest of the tool has used 2b or 7a since v1.13.0.
  Its summary row no longer calls such a form "N/A — Prime form"; it notes that
  Item 7a names a subcontractor while Item 2b is empty.
- Demonstration seed text cited authorities wrongly. It attributed CUI
  safeguarding to 32 CFR Part 117, which places CUI outside its scope
  (117.7(h)(1)(iii)); it required a certificate of destruction for all classified
  material, where 117.15(e)(2)(vii) requires destruction records for TOP SECRET;
  and it named a visit system rather than the rule. Each paragraph was checked
  against the approved library and now carries a verified locator, and a
  regression test refuses any citation in the seed that is not on that list.
- Opening a draft saved by an earlier version that still holds Source &
  Validation Log entries, attached files or supporting records now says so first.
  The notice lists what the draft holds and offers Export, then open; Open
  without exporting; or Cancel. Escape cancels. The export is the stored
  workspace exactly, which v1.13.0's Load Draft reads back. Before opening, the
  tool asks whether the file saved, because the browser cannot confirm a
  download. Either choice is written to the audit log. An empty log or untouched
  records panel, which every v1.11.0-v1.13.0 draft carries, raises nothing, and a
  read-only tab never prompts because it never saves.
- Validation counts are refreshed automatically after an update. Each draft's
  counts now record the tool version that produced them, and on load any draft
  counted under a different version is recounted once, without a prompt. Status,
  holds, notes and the stored workspace are not changed, so the pass cannot drop
  earlier-version material. A version stamp with unchanged counts does not count
  as a change since the last backup. Opening a draft waits for the pass to finish.
  Manage → Recount validation now shares that code and, like the automatic pass,
  re-reads each draft before writing it, so a status change or hold made on the
  dashboard during a long recount is no longer overwritten by the recount's
  snapshot. One draft that cannot be checked no longer stops the rest.

Not done: the post-upgrade recount runs on load, not after a backup is restored
mid-session; restored drafts are recounted at the next load. No new storage,
service or network call is introduced.

## v1.14.0 - 13 September 2026

Tool version 2.126. Removes the Source & Validation Log and the Optional
supporting records panel. Existing drafts, templates, approval holds and the
v1.13.0 corrections are retained.

- Removed the Source & Validation Log: its panel, PDF export and file
  attachments. It recorded the preparer's working material - sources consulted,
  notes and uploaded files - which is not needed to prepare or issue a DD Form
  254.
- Removed the Optional supporting records panel (introduced in v1.11.0): guidance
  sources, contract attachment reconciliation, attachments and delivery,
  requirements and cost estimates, questions and decisions, changes and closeout,
  local review history, its separate review PDF, its review findings in the
  Contracting Officer package and its Item 13 insertion. It too recorded working
  material rather than anything the form requires.
- Kept the Final-form retention guidance those records carried (32 CFR
  117.13(d)(5); DoDM 5205.07 section 10.5). It still appears in the Item 3
  instructions, the Item 3c validation note and the CO package. It previously
  lived in a script block that loaded after the first validation run; it now
  loads with the form.
- The tool no longer stores uploaded file bytes. Its remaining file inputs import
  drafts, backups and template data.
- Drafts saved by earlier versions still open, including supporting records
  whose schema the removed validator would have rejected. Their log entries,
  attachments and supporting records are no longer shown and are not written back
  when the draft is next saved from the form; until then they remain in browser
  storage and Full Backup. Restoring an older backup no longer rejects it for its
  supporting-records data. To keep that material, export it from v1.13.0 before
  opening the draft here.
- The Item 13 drafting tools from v1.12.0 - site reuse, go-to-field, combined
  template insertion and unfinished-prompt search - are unchanged.

## v1.13.0 - 12 September 2026

Tool version 2.125. Correctness fixes to what the tool asserts about the form,
plus post-contract retention tracking. Existing storage, records and approval
holds are retained.

- Separated the DD Form 254's own CUI marking from the contract's CUI
  requirements. Item 10j, Item 11l, a CUI designation, a distribution statement
  or an LDC say the CONTRACT involves CUI; they no longer mark the FORM. A
  draft with 10j ticked was badged CUI, raised the encryption banner, was split
  into its own bulk-issuance audience and went out with a (CUI)(CUI)(CUI)
  subject line over a form marked UNCLASSIFIED. A DD Form 254 naming CUI
  categories for a classified contract is routinely UNCLASSIFIED; marking an
  unclassified document as CUI is a marking error in its own right. Validation
  still reports the contract requirement and points at the Item 13 protection
  guidance the GCA must supply, but no longer instructs the preparer to select
  CUI before export.
- The SAP flag now adds the constraint it exists for. Ticking SAP DD-254 only
  revealed an advisory panel and appended an Item 13 tag; it raised no finding
  and gated nothing, so a SAP subcontract could reach Issued with no
  subcontractor signature recorded. Both behaviours were keyed on Item 2b alone,
  so a form naming its subcontractor in Item 7a got nothing. A SAP subcontract
  is now any SAP-flagged form identifying a subcontractor in 2b or 7a; the
  requirement is a finding, the card shows it as owed, and issuance states that
  access stays closed until the signature is held. It does not block issuance,
  because the form must go out to be signed. (DoDM 5205.07 10.1.d)
- Corrected where that signature goes: nowhere on the form. The tool told
  operators the subcontractor "countersigns Item 17" in eleven places. Item 17
  is the issuer's certification, carrying one signature field (17h) for the
  certifying official; the APR 2018 form has no subcontractor signature block at
  all. Each now states the requirement and the gap, and recording a signature
  asks where it is held, since with no block on the form the location is the
  only thing identifying it.
- Item 13 states a classified mailing address once when the Item 7 subcontractor
  is also an Item 8 performance location. Keyed on CAGE; Item 6 is excluded. A
  genuine disagreement between the two is reported rather than hidden.
- Restored the Items 16 and 17 required-field asterisks. The asterisk states
  what the FORM requires; the REQ list states what the PREPARER must finish
  before handover. Those are different claims and may differ, so Items 16/17
  stay outside REQ and never block a draft.
- The preparer's worksheet no longer mislabels the boxes it reports. It kept a
  hand-written copy of the Item 10/11 labels that had drifted: 11c read "Use of
  SCG" (the box is receive/store/generate) and 11k read "COMSEC (FOCI
  considerations)" (the box is Defense Courier Service), while 11b and 11d had
  lost the words carrying their restriction. Labels are now read from the boxes.
- Added template source provenance - Original, numbered Revision, or Final,
  beside the existing source date - carried through template import and export.
- Added two independent 32 CFR 117.15 two-year retention clocks. Revising a
  template to Final starts the window to return or destroy what is held.
  Issuing a Final DD Form 254 starts a separate window to get the subcontractor
  to return, transfer or destroy what it holds, anchored to the Item 3c date and
  falling back to issuance, with a card badge escalating at ninety days and an
  optional calendar invite. Neither is the Item 3b(3) biennial review, which
  applies to revisions only and is still cleared on a Final.

## v1.12.0 - 8 September 2026

Added Item 6/7 performance-site reuse, direct validation navigation, inline findings, combined reviewed Item 13 insertion and unfinished-template-prompt selection. Supporting records now sit below the source log and add no extra issuance confirmation. Existing storage, records and approval holds are retained. Verified: 1001 regression assertions and both native Chrome builds pass.

# DD-254 Interactive — change notes

## v1.11.0 — 2026-09-07

Tool version 2.123. A single-file release with additive review records stored
inside each existing browser workspace; no new server, runtime dependency,
account, network call or storage service.

- Qualified general and SAP completion/retention guidance across Items 3/5,
  help, templates and the CO package. Sources retain edition, locator, scope
  and review date; existing contracts keep their recorded clause basis.
- Added contract attachment reconciliation, document version/supersession
  references, existing-file hash references, and separately recorded delivery
  and acknowledgment evidence.
- Added policy questions with competing sources, reviewer, recorded response,
  scoped resolution and history. Changed evidence prompts renewed review.
- Added requirements with authority, site, implementation and inspection
  ownership, criteria, effort/cost assumptions and estimate status. Unknown
  cost remains unknown; a zero estimate needs a written basis.
- Added previewed Item 13 insertion. It preserves surrounding text, excludes
  cost/decision notes and refuses to overwrite previously inserted wording
  that the preparer changed, removed or duplicated. Items 14/15 remain separate.
- Added impact review for requirements and attachments, including named changed
  dependencies, and closeout actions with dates, authorization and evidence.
  Reminders refresh in the open review panel and on reopening a draft.
- Added a selected-record review PDF and CO-package review evidence. Reports
  contain this draft only, omit unselected records and embedded attachments,
  and never record sending, receipt, incorporation or approval automatically.
- Single/bulk issuance shows advisory review findings after mandatory checks.
  Approval holds remain independent. Workflow reset archives prior Astra events
  and clears inherited receipts, recorded decisions and action completion.
- Added schema validation before restore writes, full-backup coverage, manual,
  security guidance, PRD implementation map and release evidence.
- The optional review panel renders on opening and skips unnecessary form
  scans for empty review records during portfolio recounts.

Validation change: a SAP Final no longer mechanically requires Item 5 Yes
solely because Final was selected. Item 5 remains required for the ordinary
extended-retention path. SAP disposition and continuation require the recorded
applicable authority; this change does not resolve or bypass an approval hold.

The regression count and exact bytes are recorded in BUILD_FACTS.md. Official
and demo browser tests cover real controls, official PDF export, Astra Item 13
insertion, selected review PDF content and browser persistence. Prior release
files remain available. No Government acceptance or field pilot is claimed.

## v1.10.0 — notes, backup custody and reproducible releases — 2026-09-04

Tool version 2.122; follows the v195 / Tool 2.121 release. Earlier versioned
official and demo files remain unchanged.

- Dashboard notes preserve rapid edits across multiple records. Pending text
  remains visible across dashboard redraws, and Full Backup flushes it.
- Full Backup captures active form/template edits before reading the stores.
  Confirming an older snapshot no longer clears reminders for later edits.
- A failed individual IndexedDB write retains the newest draft in the open tab
  and makes that emergency copy available to Full Backup. A failed database
  read refuses the backup instead of describing an empty portfolio as success.
- Classification help accurately states this tool's UNCLASSIFIED/CUI limit.
  It no longer claims that an actual DD Form 254 cannot be classified.
- The displayed tool version comes directly from TOOL_VERSION.
- Semantic release selection, a tracked demo seed and a parity check make demo
  regeneration reproducible. Build facts require a passing test log with the
  exact HTML hash and now measure component shares using UTF-8 bytes.
- The test harness uses pinned dependencies and Node 24. Hold-dialog tests wait
  for their controls; asynchronous assertions fail with a named deadline.
- Corrected flat-form provenance, release/download links, maintainer instructions
  and the documentation inventory. Updated both generated manual copies and
  added a security fact sheet and release assessment.

Validation: 957 regression assertions; official/demo browser smoke checks,
script syntax, demo parity, split/rebuild round trip, manifest agreement and
upstream pdf-lib verification are required before release. No classification
determination or approval gate was added or relaxed.

Written 2026-08-11 from the record of the sessions that produced these versions.

## v195 — issuance, custody and revision safeguards — 2026-08-29

**GitHub release channel.** The complete v195 / Tool v2.121 codebase is shipped
under the stable public-release filename `DD254_Interactive_v1.9.HTM`. The
public demonstration build also retains the plain-text dashboard feedback
contact; it adds no feedback button, mail action, modal or exit prompt.

**Fixed — bulk e-mail audience isolation.** A selected issuance no longer
combines unrelated recipients into one message. Records are grouped only when
their normalized To line, CC line and CUI status are identical. The bulk window
creates one prepared e-mail per audience group and names the DD-254s that belong
in each message. A CUI and non-CUI record never share a message, even when their
addresses match. This prevents one contractor's form or attachment list from
being exposed to another selected record's audience.

**Fixed — Block 18f follows its checkbox.** Unchecking 18f immediately clears
its hidden recipient text. Legacy hidden 18f text is ignored by the live form,
templates, stored workspaces, official export data, distribution rows and
prepared e-mail. Checked 18f addresses still join Item 6/7/8 CSOs on CC.

**Fixed — CUI handling is derived from the work.** The dashboard marking,
distribution warning and prepared subject now recognize Item 10j, Item 11l,
CUI designation fields, distribution statements, LDCs and the selected
DD-254 template—not only the marking selector. If those indicators are present
while the marking remains UNCLASSIFIED, validation shows an informational
warning and e-mail still receives the `(CUI)(CUI)(CUI)` safeguard.

**Fixed — failure paths preserve custody.** A draft write that exhausts or
loses persistent browser storage now stops claiming success, keeps the newest
copy visible in the open tab, and raises a persistent red warning. A later
unrelated transaction cannot clear that warning while an emergency copy still
exists. Full Backup now clears its change counter only after the operator
confirms that the file finished downloading and was saved.

**Added — full revision reporting.** Compare now walks the entire retained
parent chain, uses human-readable field names, reports Item 13 by reference
section, preserves complete previous and revised text, identifies a missing
ancestor, and exports a paginated PDF change report. The export is written to
the audit history.

**Guarded — mail handoff length.** If a prepared `mailto:` exceeds the
conservative browser handoff budget, the Open e-mail link is disabled and the
window offers Copy To and Copy CC instead of attempting an unreliable launch.

**Corrected — visual contract.** Items 16 and 17 remain intentionally outside
preparer validation, so their unsupported required-field asterisks were
removed. The dynamic PDF still contains the official signing fields.

**Testing and release parity.** Regression coverage was expanded for every
path above and passed `951 PASS / 0 FAIL`. The official and demonstration
builds, demo script, user manual, security fact sheet, test instructions,
build facts and rebuild manifest were updated together at Tool v2.121.

## v194 — Block 18f recipients on prepared e-mail — 2026-08-28

**Changed.** E-mail addresses entered in Block 18f — Others as necessary —
now join the Item 6/7/8 CSO addresses on **CC** when the operator opens a
prepared issuance e-mail. The requestor and Item 6/7/8 FSO fields remain on
**To**. The manual FSO list and addresses found only in Item 13 remain outside
this narrower issuance audience.

**Single and bulk parity.** The same recipient builder serves one-record and
bulk issuance, so Block 18f behaves identically in both windows. Addresses are
still deduplicated case-insensitively across all selected DD-254s and both
recipient lines. An address already claimed on To is not repeated on CC, and
all recipients remain separated by a semicolon followed by one space.

**Testing and documentation.** Regression coverage now exercises Block 18f in
single and bulk `mailto:` links, cross-line and cross-record duplicate removal,
the exact delimiter, and the visible recipient guidance. The complete suite
passed `933 PASS / 0 FAIL`. The official and demonstration builds, demo script,
user manual and rebuild metadata were updated together. Both builds passed
syntax and live-browser smoke checks at Tool v2.120, and the demo remained
identical to the official build except for its deliberate fictitious seed.

## v193 — bulk issuance and safer prepared e-mail — 2026-08-28

**Added.** The dashboard selection bar now offers **Issue selected**. When two
or more cards are selected, either that button or changing one selected card to
Issued starts one bulk issuance for the whole group. The tool preflights every
selected DD-254 first. An already-issued or terminal record, an unresolved
validation error without its own override, or an open approval hold stops the
entire group before anything changes. Open operational holds and missing NISS
verification are presented once for the group and still require an explicit
decision.

**Added.** The bulk distribution window keeps each DD-254 in its own section,
with its own Item 18 rows and attachments, while offering one prepared e-mail.
Requestors and Item 6/7/8 FSOs are combined on **To**; Item 6/7/8 CSOs are
combined on **CC**. Addresses are deduplicated case-insensitively across every
selected record and both recipient lines. Distribution and audit entries are
still stored separately on each DD-254. **Cancel all** leaves every record
unissued, and the selected draft updates are committed in one storage
transaction so a write failure cannot issue only part of the group.

**Changed.** Every populated address on both **To** and **CC** is now separated
with a semicolon followed by one space (`; `). v192 used commas in the prepared
`mailto:` link, which some mail applications could read as one combined
address.

**Added.** If the form is marked CUI, or its selected DD-254 template is marked
CUI, the prepared subject starts with exactly `(CUI)(CUI)(CUI)`. In a bulk
issuance, one CUI record applies that visual warning to the combined message.
The distribution window continues to remind the operator to encrypt the
message and applicable attachments. The tool still does not connect to a
mailbox or send a message.

**Testing and documentation.** Regression now verifies the exact separator,
single and bulk CUI subject warnings, cross-record and cross-line deduplication,
the selected-status bulk path, separate per-record distribution, hard-stop
preflight, and Cancel-all behavior. The complete run passed `933 PASS / 0
FAIL`; both official and demonstration builds passed browser smoke and syntax
checks, the two builds remained identical except for the deliberate demo seed,
and the rebuild kit reproduced v193 byte-for-byte. The demonstration script and
user manual were updated for v193.

## v192 — direct Outlook/default-mail handoff — 2026-08-27

**Fixed.** The v191 **Open e-mail** control created and clicked a hidden link in
script. Embedded browsers could interpret that synthetic click as a request for
a new web window even when Windows had Outlook registered for `mailto:`.

**Changed.** The issued-distribution dialog now renders the prepared `mailto:`
as the visible link the user clicks. There is no hidden anchor, synthetic click,
`window.open`, or target requesting a new tab. Windows can therefore hand the
message directly to its registered e-mail application. Recipient mapping and
case-insensitive To/CC deduplication are unchanged from v191.

**Guarded.** When the saved DD-254 contains no requestor, Item 6/7/8 FSO, or
Item 6/7/8 CSO e-mail address, the link has no destination and explains what is
missing rather than attempting an empty compose window.

**Testing and documentation.** Regression coverage now asserts that the actual
visible control is the mailto anchor, has no new-window target, and becomes
inert without recipients. The complete run passed `927 PASS / 0 FAIL`; both
official and demonstration builds passed browser smoke testing, and the rebuild
kit reproduced v192 byte-for-byte.

## v191 — prepared e-mail at issuance — 2026-08-27

**Added.** The Record distribution window shown during the transition to
Issued now includes **Open e-mail**. It opens a prepared message in Outlook when
Outlook is the computer's registered mail handler, or in the computer's other
default e-mail application.

**Recipient mapping.** The saved DD-254's requestor plus the FSO e-mail fields
from Items 6, 7 and every Item 8 location are placed on **To**. E-mail addresses
found in the Item 6, 7 and Item 8 CSO text are placed on **CC**. Addresses are
deduplicated case-insensitively across the entire message; an address already
on To is not repeated on CC. The manual FSO list, Item 13 and Item 18f are not
silently added to this narrower issuance message.

**Safety boundary.** The feature uses a `mailto:` handoff. The offline tool
does not connect to a mailbox, send a message, or mark distribution as complete.
The user reviews and sends in the mail application, then records distribution
separately in the existing dialog.

**Testing and documentation.** Added regression coverage for role mapping,
source boundaries, case-insensitive cross-line deduplication, the encoded mail
handoff and the issued-dialog control. Updated the demonstration build,
demonstration script and user manual for v191. The complete run passed
`927 PASS / 0 FAIL`; both official and demonstration builds passed browser
smoke testing, and the rebuild kit reproduced v191 byte-for-byte.

## v190 — authority-correct Contracting Officer Package — 2026-08-26

**Corrected.** Replaced obsolete or misapplied clause mappings throughout the
live clause panel, subcontract flow-down guidance and generated Contracting
Officer Package. DFARS 252.204-7005 is no longer presented as a SAP/SCI clause;
252.204-7008 is no longer described as a NATO or export-control flow-down; and
252.204-7003 is no longer tied to CNWDI. FAR 52.204-2 now uses its
substantially-conforming subcontract language, and overseas clauses are review
prompts rather than automatic consequences of Item 11f.

**Added.** The CO package now checks entity eligibility and safeguarding
capability separately; Item 12 completion; Item 13 quality and supporting
documents; CUI designation and contract direction; revised/final/solicitation
lifecycle actions; Items 14 and 15 coordination; minimum signed distribution;
and the foreign/NATO instrument boundary. CNWDI now cites 32 CFR 117.20 and
classification-guidance responsibility cites 32 CFR 117.13(d).

**Safer clause presentation.** Renamed the clause output to `Contract Clause
Applicability Review`, added the current DFARS 204.73 review set, and states
that DD Form 254 selections do not prescribe a complete clause matrix. COTS,
acquisition type, agency supplements, location, personnel status and actual
subcontract performance still require contracting-officer review.

**Testing and documentation.** Added focused regression coverage for the
corrected citations, CUI gaps, Item 12, minimum distribution and stale-clause
exclusions. Updated the demo instructions and user-manual source for v190; the
release facts, final assertion count and rebuild manifest are regenerated from
the verified official file. The complete run passed `923 PASS / 0 FAIL`, and
the rebuild kit reproduced the v190 file byte-for-byte.

## v189 — sign the dynamic PDF, not the drafting screen — 2026-08-26

**Changed.** Removed the visible Item 17h Signature placeholder and Item 17i
Date Signed input from the browser drafting form. Those two items belong to the
generated dynamic DD Form 254 and are completed there during signing.

**Data boundary.** Item 17i is no longer captured in draft data or carried into
the XFA data packet. The packet deliberately emits a blank signed-date value,
leaving the dynamic PDF's own signing workflow in control. The browser still
captures Items 17a through 17g, and the embedded government form and its Item
17 signing controls are unchanged.

**Release parity.** Added `DD254_Interactive_v189_DEMO.HTM` and
`DEMO_SCRIPT_v189.md`, updated the user manual and test instructions, and
regenerated the build facts and rebuild manifest from the official v189 file.

**Testing.** Added regression coverage proving 17h/17i are absent from the
drafting screen and saved form data, the XFA signed-date value starts blank,
and the internal PDF oracle still preserves its Item 17h signature field. The
complete v189 run passed `918 PASS / 0 FAIL`.

## v188 — cited, nonblocking access and performance advisors — 2026-08-26

**Promoted.** The separately evaluated v187 advisory prototype is now the
official `DD254_Interactive_v188.HTM` release, tool version 2.114.
`DD254_Interactive_v187.HTM` remains intact as the preceding official build;
the prototype also remains as the review record that preceded promotion.

**Added.** An Item 10 Access Eligibility Advisor that compares the form's
required FCL and safeguarding levels with a user-entered NISS verification
snapshot, selected special-category levels, on-site handling, and supporting
authorization evidence. Coverage includes SCI, SAP, NATO, CNWDI,
RD/FRD, COMSEC, FGI, ACCM, CUI, foreign/NATO recipients, SAPF/SCIF status, and
the Item 11l classified-access basis.

**Safety boundary.** Advisor findings are rendered in a separate array and are
never added to `DD254_ERRORS`, `DD254_WARNS`, compliance holds, status gates, or
official PDF data. The advisor classifies findings as potential internal
contradictions, access/work-start holds, evidence or clarification needs, and
information. Every finding remains advisory and identifies its authority.

**Changed.** The advisor introduction now lists the authorities and guidance
used by the advisor: 32 CFR Part 117, the DD Form 254 Instructions, DoDM
5105.21 Volume 3, DoDM 5205.07, DoDI 5200.48, and DoDM 5200.01 Volume 3. The
notice calls the collection authorities and guidance rather than describing
every source as a DoDI.

**Removed.** The redundant `Item 13 Template Language` section from the
Checklist & Templates side panel. `DD-254 Template Language` remains the single
visible template workflow, while the shared defaults and section-composer
helpers remain available behind it.

**Added.** A dedicated `Item 11 Performance Advisor` beneath Item 11. It checks
11a through 11m against safeguarding, related Item 10 selections, Item 13/14
support, Item 18d distribution, prohibited combinations, and external evidence
such as DTIC sponsorship, COMSEC account authority, TEMPEST/OPSEC direction,
Defense Courier approval, overseas coordination, and CUI designation. Its
findings and evidence snapshot remain separate from all blocking validation and
official PDF data.

**Changed.** Thirty-one rule-backed conditional alerts now display an
`Authority:` footer in the same visual pattern as the advisory findings. The
references identify the applicable DD Form 254 Instruction item and, where
applicable, DoDM 5105.21-V3, DoDM 5205.07 (2025), DoDI 5200.48, or DoDD
5205.02E. The subcontractor e-mail reminder is expressly labeled `Workflow
control:` so it is not presented as a regulatory mandate. The reference footer
is display-only and does not change warning severity, validation counts, draft
status, workflow gates, or exported form data.

**Changed.** Prototype wording and badges were replaced with official
nonblocking-advisor wording. The NISS and Item 11 evidence snapshots remain in
the saved workspace for continuity across revisions but are deliberately
excluded from the official DD Form 254 data.

**Release parity.** Added `DD254_Interactive_v188_DEMO.HTM` and
`DEMO_SCRIPT_v188.md`, updated this manual and the test instructions, and
regenerated the build facts and rebuild manifest from the official v188 file.

**Testing.** The regression suite now covers the Item 1a SCI contradiction,
the Item 11 cross-checks, persistence and PDF exclusion of advisor evidence,
all registered authority footers, workflow-control labels, and confirmation
that neither advisor nor its references alter validation or status gates. The
complete v188 run passed `916 PASS / 0 FAIL`.

## How to read this, and what it is not

**These notes are reconstructed, not derived.** There is no version control on
this project. Official builds v176 through v184 and v186 through v195 exist on
disk; v185 and builds before v176 do not. Hashes for absent builds are the values
recorded when those versions shipped and **cannot be re-checked today**. Treat
this as a release log, not as proof of an artifact that is no longer present.

**v155 is the starting point, not a change entry.** It is the build that
existed before this run of work. What it contained is not described here.

**Assertion counts are from actual recorded runs**, never from counting
declarations in the suite source — the same rule `make_build_facts.py` follows.

---

## Summary

| Version | SHA-256 (short) | Assertions | Headline |
|---|---|---:|---|
| v155 | `d0789c3c017fa2e4` | 566 | baseline (inherited) |
| v156 | `53fb6c19ae59d85b` | 593 | Settings panel, app-shell dark theme |
| v157 | `0596b895da4d8801` | 609 | Task order / effort number, Item 13 head line |
| v158 | `2ef6a0458590618e` | 626 | CUI designation block (3 rows) |
| v159 | `fdf72287abf1db98` | 644 | Limited dissemination controls |
| v160 | `ed5a9b83d3acb68b` | 660 | DoD distribution statements |
| v161 | `887ea743c93f0c50` | 678 | Configurable export filename |
| v162 | `9327fc76a6f83252` | 697 | Item 13 section composer |
| v163 | `74ec62f60db711a6` | 697 | Settings button restyle |
| v164 | `62e8b6aa4c42c48b` | 700 | Composer refresh fix |
| v165 | `a833477448b233f2` | 702 | `Reference NNx:` section format |
| v166 | `f08ecf28e757b69f` | 718 | Save Item 13 language to a template |
| v167 | `ac6d35fcc2fe4ddf` | 727 | Validation and checklist split into two panels |
| v168 | `ea74230a75ffc8dd` | 737 | Chain of custody |
| v169 | `5595def5f5b09310` | 752 | Semicolon delimiter, per-flag dismissal |
| v170 | `752421fb0e5c1580` | 761 | CSV formula injection guard |
| v171 | `79e11c376edbe23f` | 770 | Item 13 cleanup/undo, durable audit writes, export hardening |
| v172 | `55bd29a2b821a77f` | 782 | Explicit save and saved-state in template editors |
| v173 | `ac87bb2b946349bf` | 795 | Standalone DD-254 — combined Block 2a |
| v174 | `463d971e90973a6e` | 803 | Durable template writes, safe validation rendering, dynamic-only official PDF |
| v175 | `272fddaef6691259` | 803 | pdf-lib MIT attribution — vendored hash changed |
| v176 | `3753ff5ce021f96a` | 803 | Fictional phone number in a comment |
| v177 | `185d520e4914acf3` | 815 | Task order templates |
| v178 | `1771281ae3a27891` | 834 | Multi-facility organisations, bulk CAGE expansion |
| v179 | `40f4587781e5f256` | 838 | Template editor row layout fix |
| v180 | `5deb6b124442b0f6` | 843 | Template editors use the window |
| v181 | `fdeff1d1c475dc0e` | 856 | Scalable workspace — width presets, drag handle, text size |
| v182 | `d9dd9b488fff4852` | 861 | Stylesheets that never applied — v167, v180, v181 made live |
| v183 | `c1824211af883fda` | 871 | Clear the audit log, export-first with a tombstone |
| v184 | `f3255986d5570296` | 877 | Attribute-injection fix in the audit viewer, one shared PDF text sanitiser, Item 10/11 checkbox dead zone closed |
| v185 | `669806e853b5ec96` | 894 | Draft card overflow menu, searchable Manage menu, bulk selection/export, guidance search, tile hover/focus |
| v186 | `885297d3916c49d2` | 895 | Live Validation / Checklist panels fill their actual height instead of hugging a ~250px minimum |
| v187 | `a3607f369d2a0e85` | 906 | A cleared compliance hold stays cleared |
| v188 | `a4d96fcac53ea7a3` | 916 | Cited, nonblocking access and Item 11 performance advisors |
| v189 | `a44bd7ee258211fd` | 918 | Items 17h and 17i move from the browser to the dynamic PDF signing workflow |
| v190 | `9f032a083f0cef8f` | 923 | Authority-correct CO package, clause applicability review, CUI/lifecycle/distribution checks |
| v191 | `4faf344ac8bc2dcf` | 927 | Prepared issuance e-mail with role-based, deduplicated To and CC recipients |
| v192 | `5a0e6308227bfc21` | 927 | Direct browser-native mailto handoff to Outlook or the default mail application |
| v193 | `175e6d41ff33c0e1` | 933 | Bulk issuance, semicolon-space recipients and triple CUI subject warning |
| v194 | `7fa87f0970a15ae9` | 933 | Block 18f e-mail addresses join CSOs on CC for single and bulk issuance |
| v195 | `01cd3d9b88cf1833` | 951 | Audience-safe bulk issuance, durable draft warnings, full-chain PDF change reports |

Net: **+385 assertions**, 566 → 951. Final v195 size and hash are recorded in `BUILD_FACTS.md`.

---

## v156 — Settings panel and dark theme

**Added.** A Settings screen under Manage → Preferences, built as a registry
(`SETTINGS_DEFS`) with exactly one reader and one writer per setting, so adding
a setting later is one array entry rather than new markup plus a handler plus
new persistence. Four settings: appearance, form layout, backup reminder
threshold, owner name.

**Added.** A dark theme scoped to the application chrome — dashboard, menus,
modals, template editors, validation panel. The DD-254 facsimile stays white
so what is on screen matches what prints. The whole theme sits inside
`@media screen`, which is the structural guarantee it cannot reach print or an
export.

**Changed.** The one-page / step-by-step form layout toggle already existed as
a floating button (`wizSetView`); it was surfaced as a named setting. The
button and the setting share one writer and cannot disagree.

**Changed.** Backup reminder became a threshold. Default 1 reproduces the
previous behaviour exactly. Below the threshold the change count is still
shown, suppressed as a warning rather than hidden as a fact. Zero is not
offered.

**Not done.** `prefers-color-scheme` / "match system" was deliberately skipped.
The form facsimile was deliberately left light.

---

## v157 — Supported effort number

**Added.** An optional task order / BPA / other effort number under Item 2,
labelled as a tool field with no official sub-letter badge — there is no
Item 2 box for it on the form. Entering a number writes
`This is in support of effort <n>.` at the top of Item 13.

**Added.** `i13HeadOffset()` as the single definition of where Item 13 content
begins.

**Fixed.** `slInsert` prepended standard language at offset 0, which would have
landed it above the supported-effort line. It now asks `i13HeadOffset` rather
than assuming.

**Fixed.** Contract Type templates replace Item 13 wholesale and dropped the
line while the field stayed filled. `ctApplyWsToForm` now re-syncs.

**Behaviour.** Write-once placement: an existing line is rewritten where it
stands, so moving it down the block is respected.

---

## v158 — CUI designation block

**Added.** Optional Controlled By, CUI Category and Point of Contact fields
under Item 18, written at the very bottom of Item 13 after five blank rows.
All labels print even when blank, so a missing element is visible rather than
silently absent.

**Added.** `i13TailOffset()` as the single definition of where the managed tail
begins. `cmaSync` was routed through it — the classified mailing addresses and
the CUI block both claimed "the bottom".

**Fixed.** Four sites collapse runs of three or more newlines, which would have
crushed the five blank rows. The tail is rebuilt after those run.

---

## v159 — Limited dissemination controls

**Added.** Ten LDC controls rendered from a registry (`LDC_OPTIONS`) with full
descriptions on hover, multi-select, alphabetised by marking and joined with a
single forward slash per CUI marking guidance. `REL TO`, `DISPLAY ONLY` and
`DL ONLY` take a typed list.

**Fixed.** `applyWorkspace` sets checkboxes directly and never fires the change
handler, so reopening a draft with `REL TO` ticked left its country list stored
but its input hidden and uneditable. Visibility now derives from tick state.

---

## v160 — Distribution statements

**Added.** Statements A–F with verbatim templates, a reason-for-control picker
filtered per statement from the source table, YYYYMMDD date, controlling
office. An invalid statement/reason pairing cannot be produced.

**Decision.** Category lists are per-statement, not one shared list: B offers
`Proprietary Information` and `Small Business Innovation Support (SBIR)` where
E offers `Proprietary Business Information` and `SBIR`. Carried verbatim.

**Fixed.** `applyWorkspace` assigned `distCat` before its options existed, so
the reason silently blanked on reopen — the same failure the `ctTplSel` comment
already documented.

**Decision.** Statement and LDC are joined with a semicolon, not a slash: the
controls are already slash-separated among themselves.

---

## v161 — Configurable export filename

**Added.** Settings → Filename contents. Thirteen boxes selectable and
orderable, dash or underscore separator, live example. Defaults reproduce the
previous fixed convention exactly so no existing exports rename on upgrade.
Each box is capped at 30 characters; empty boxes are skipped without leaving a
separator.

**Reverted during development.** An attempt to strip the separator from values
destroyed real contract numbers (`N00178-24-F-1234` → `N0017824F1234`) and was
caught by three existing assertions.

**Changed (test).** "The Contract Type editor does not offer Block 2a" scanned
the whole document and matched the new Settings picker. Scoped to `#tplView`.

**Not done.** Item 3a has no field — Item 3 is radios, not a text box. The
validation log still builds its own filename from `i2a` directly rather than
going through `dd254ExportName`.

---

## v162 — Item 13 section composer

**Added.** Settings → Item 13 layout: one block, or a labelled section per
ticked Item 10/11 box.

**Architecture.** Sections are managed regions of the same Item 13 text, found
by heading and rewritten where they stand. There is no second store, so
switching layouts alters nothing, and the raw Item 13 field stays visible below
as the failsafe because it *is* the field.

**Behaviour.** A section ends at the first blank line after its heading. The
alternative — running to the next heading — was caught by an assertion eating
a paragraph the operator had typed below.

---

## v163 — Settings button

**Changed.** "Back to dashboard" restyled to `pbtn-primary` at 13px. No
assertion change.

---

## v164 — Composer refresh

**Fixed.** The composer only re-rendered when the layout setting changed, so
ticking an Item 10/11 box produced no section. Every assertion had called
`b13RenderCompose()` explicitly and passed while the real path was broken.

**Changed.** Hooked to `run()` rather than to the four separate toggle paths.
Markup is only rebuilt when the *set* of sections changes, so a keystroke
elsewhere does not take focus out of a section box.

---

## v165 — Section format

**Changed.** Sections write as `Reference 10a:`, a blank line, then the text.
The boundary rule changed with it — the mandated blank line is stepped over
before the body is measured.

**Behaviour.** Written as `Reference`, read loosely: `Ref. 10a:` and
`Refs 10a:` also match, because inserted templates and older drafts use them
and a section the composer cannot find is one it would silently duplicate.

---

## v166 — Save language to a template

**Added.** Item 13 language for an Item 10/11 box can be pushed into the
selected DD-254 Template Language template, from the section box or from the
side-panel card. Refused with a reason when no template is chosen or the box is
empty; asks before replacing existing language.

**Changed.** In sections layout, Item 10/11 cards leave the side panel and
their inserts move into the section boxes. Items 12, 14, 15 and 18f stay.

**Fixed.** `TPL_DEFAULTS['10a'].text` already began `Reference 10a:`, so
inserting it produced two headings. `b13SectionSet` now strips a leading
heading from any text handed to it.

---

## v167 — Two panels

**Changed.** The right-hand panel split into **Live Validation** (errors,
Item 3 rules, warnings, flow-down, clauses, required Item 13 entries,
completion status) and **Checklist & Templates** (standard language, DD-254
template language, Item 13 template language, email distribution, attachment
reminder). Each scrolls independently; the column became the frame.

**Why.** Scrolling down to reach the template language pushed the errors off
screen in a tool whose point is that the errors stay in front of you.

---

## v168 — Chain of custody

**Fixed.** `dashDelete` wrote the `deleted` audit entry *before* the
confirmation, so cancelling left the record asserting the destruction of a form
that still existed.

**Added.** Deleting a draft that has descendants now names them and states that
the revision trail will break. Proceeding records how many were orphaned.

**Changed.** The audit log moved from localStorage to the drafts database. Cap
raised 5,000 → 100,000, and reaching it now records what was removed and the
dates covered, rather than silently shifting the oldest off the front. At a
thousand forms a year the old ceiling arrived in about four months.

**Changed.** Reads stayed synchronous — eleven call sites expect an array from
`audAll()`.

**Added.** `auditSha256` in Full Backup, separate from the body hash so older
backups keep verifying. Restore verifies, then merges and de-duplicates rather
than replacing, so restoring an older backup cannot move history backwards.

---

## v169 — Semicolon and per-flag dismissal

**Fixed.** `10a;` was not detected as an Item 13 marking while `10a ;` was —
the spelling people actually type was the one that silently produced no entry
and left the warning lit. Semicolon added to the delimiter set and to the
disclaimer pattern.

**Added.** Any live validation finding can be set aside with a required written
reason, recorded against that draft with author and timestamp and written to
the audit log. It stays on the panel, struck through, with a *put back*
control; it only stops counting toward the total that holds the status at
Draft.

**Deliberately not possible.** A dismissal cannot clear a compliance hold. An
assertion fails if the hold gate ever starts depending on dismissals or stops
preceding `statusOverride`.

**Behaviour.** Findings are keyed by text, so rewording a rule asks for the
judgement again. Dismissals survive form changes until cleared by hand.

---

## v170 — CSV formula injection

**Fixed.** `ioCsvEsc` did RFC 4180 quoting but nothing for formula injection. A
cell beginning `= + - @` tab or CR is evaluated by Excel and LibreOffice on
open. This affected the audit log, portfolio and template exports — all of
which carry operator-typed text — and had just been made worse by the v169
dismissal reasons landing in the audit log's detail column.

**Changed.** Guarded with a leading apostrophe on export, stripped again in
`ioCsvParse` on import, so the round-trip stays lossless and an apostrophe the
operator typed themselves is preserved.

---

## v187 — A cleared compliance hold stays cleared

**Fixed.** Clearing a GCA approval hold did not stick. Reopening the draft
raised an identical hold and forced the status back to Blocked, so a documented
approval had to be re-entered every time the form was touched.

`dashSyncCompliance` looked only for an **open** hold when deciding whether a
trigger was already covered:

    const has = rec.holds.some(h => h.k===k && !h.done && !h.sup);

Clearing a hold closes it. The next reconcile therefore found nothing open for a
trigger whose box was still ticked, and raised a fresh one — the check meant to
preserve the clearance was the thing discarding it. A trigger is now satisfied
by an open hold **or** one cleared with a recorded basis.

**Deliberately unchanged.** A hold superseded because its box was unticked does
not count as satisfied: ticking that box again is a new circumstance and a fresh
hold is correct. Reopening a cleared hold by hand still blocks. Clearing still
demands a documented basis — authority, date and reference — and an approval
hold still cannot be waved away by the status override.

**Note.** A documented clearance now survives the triggering box being unticked
and re-ticked. The approving authority does not evaporate because a checkbox was
toggled; if it genuinely no longer applies, reopen the hold or reset the
workflow.

**Rebased.** Written against v183 and re-applied to v186 after v184–v186 were
found on disk.

---

## v186 — Live Validation / Checklist actually fill the frame

**Fixed.** Reported directly: "live validation no longer spans the space it
did in previous versions." Confirmed on v184 as well as v185, so this
predates the v185 UX work rather than being caused by it — likely present
since the two-stacked-scrollers design was introduced.

`.panel-col` (the sticky sidebar holding the Live Validation and Checklist &
Templates panels) declared `max-height:calc(100vh - 32px)` but no `height`.
`max-height` only caps a box; it does not stretch one. With nothing forcing
it to the cap, the column hugged its own content instead — about 250px on a
typical screen — and each panel, a flex child with `flex:1 1 0`, had nothing
real to grow into, so both sat at their 120px `min-height` floor no matter
how much taller the viewport actually was. Verified live: on a 720px-tall
viewport the column was rendering at 250px against a 688px budget, each
panel pinned to 120px while holding 733–907px of actual content.

Added `height:calc(100vh - 32px)` alongside the existing `max-height` (kept
as a defensive cap, now redundant with height but harmless). Verified live:
the column now renders at the full 688px, and each panel gets 339px — still
scrolling independently within its own share, which was the point of the
two-stacked-scrollers design in the first place.

**Also fixed.** The comment above this rule described the intended mechanism
as "min-height:0 is what lets a flex child shrink and scroll" — but the
actual rule has always read `min-height:120px`, not `0`. The 120px floor
itself is fine (a deliberate minimum so a near-empty panel doesn't collapse
to a sliver, confirmed not to interfere with growth in this fix's live
check), so the code was not the mismatched part — the comment was, and it
has been rewritten to describe what is actually there.

**New assertion.** jsdom cannot lay out `calc(100vh - ...)`, so the test
checks what it can: that `.panel-col` has *some* declared height distinct
from `auto`, which is precisely what the bug's absence looked like.

---

## v185 — Dashboard density, discoverability, and two corrections to the v184 UX review

Implements the UX/UI recommendations from an external interface review of
v184's app chrome. Two of that review's four "hard evidence" visual findings
did not survive implementation-time verification and were dropped rather
than force-fit — recorded below so the record is honest about what was
actually wrong versus what looked wrong from one measurement.

**Corrected, not fixed.** The review flagged the "Validation & Checklist ▾"
toggle as unstyled (`border: 2px outset black`, the browser default). It was
measured at a 1280px viewport, where the toggle is `display:none` by design —
it is a small-screen-only control (`@media (max-width:1080px)`, comment "FIX
7 — collapsible validation sidebar"), and a `display:none` element's computed
border falls back to the UA default whether or not it is actually broken.
Re-checked at its real breakpoint: it renders in the app's navy/gold styling
exactly as intended. Nothing changed here.

**Corrected, not fixed.** The review also flagged one navy color doing five
jobs on a single draft card (Open/Copy/Notes/Revision all supposedly the same
blue). The CSS cascade for `#dashCards .dash-btn*` — accumulated across three
successive re-stylings of `.dash-btn-primary` still present in the sheet, only
the last of which (most specific, declared last) actually wins — already
resolves to three correctly distinct colors: primary blue for Open only,
steel-grey for standard actions, crimson for Delete. The example built to
demonstrate the finding used the wrong color for the demonstration, not a
color the running tool actually uses. Nothing changed here either.

**Added.** A "⋯" overflow menu on every draft card. Copy, Reset workflow,
Compare and the Draft-override checkbox move into it; Open, Notes, the spawn
buttons (Revision/Final) and Delete stay directly on the card. Every moved
control keeps its exact original `onclick`/`onchange` — this is placement
only, nothing about what any of them do changed. One menu per card, closes
on an outside click or when a different card's menu opens; reuses the same
toggle/outside-click shape already established for the Manage and Export
menus, generalized to handle more than one instance at once.

**Added.** A filter box at the top of the Manage menu (31 items across 5
sections, previously all flat). Typing narrows to matching actions and
collapses any section with nothing left in it; opening the menu always
starts from a cleared filter rather than wherever the last search left off.

**Added.** Multi-select on the dashboard — a checkbox per card, a header
"Select all" for whatever the current search/filter is showing, and a bar
with a count and **Export selected (.csv)**. Deliberately does not offer a
bulk status change: `dashSetStatus` carries real compliance logic (a
cancellation needs its own reason, a hold gate can trigger its own prompt),
and wrapping N of those into one bulk action would either fire N sequential
dialogs or silently thin out the audit trail a single-item change gets today.
Selection is scratch UI state — not persisted, cleared by nothing but an
explicit Clear or a deleted draft.

**Added.** A guidance search box on the form (top toolbar). Every field's
"▶ Instructions" panel is indexed by the text it actually contains; picking a
result opens that panel, switches the wizard to its step if needed, scrolls
to it, and briefly highlights it. Items 10 and 11 correctly never appear in
results — their guidance is inline tile text with no collapsible panel to
begin with, nothing to search into. Building this exposed a real bug in its
own first draft: grouped items (16, 17, 18) share one `.sec` container, and
finding a panel's label by searching that whole container for the first
`.ilabel` would have mislabelled all three as "16". Fixed before it shipped
by reading the immediately-preceding sibling instead — verified with a test
that specifically checks 16/17/18 don't collide.

**Added.** A visible hover/focus ring on every Item 10/11 tile — the whole
tile has driven its checkbox since v184's dead-zone fix; nothing about its
appearance said so until now.

---

## v184 — Attribute injection, one PDF text sanitiser, and a checkbox dead zone

Found by an external security/quality/UI review of v183 (two static-analysis
passes plus a live browser session that actually clicked the real form,
which is how the checkbox finding surfaced — every existing test drove the
tile, never the checkbox itself).

**Fixed — high.** `audView()` had its own local, weaker escape (missing `"`)
that a dismissal reason or an imported draft title could use to break out of
the `data-hay` attribute and run script directly inside the app window, no
popup or opener needed. It now calls the one shared `htmlEsc`. Four other
ad-hoc copies of the same weak escape (`tplPackPick`, `tplPackPreview`,
`ctPickContractType`, `ioPreview`) were aliased to `htmlEsc` too — none were
exploitable today, but each was a landmine for the next feature that reused
one of them in an attribute context, which is exactly how this one shipped.
New regression assertion targets attribute break-out specifically (dispatches
a real `mouseover` and checks no handler fires) — the existing injection
probes only covered tag injection, which is why this was missed.

**Fixed — high.** The flattened-PDF export and the XFA export silently used
two different text sanitisers for years: a looser top-level `sanitizePdfText`
and a second, WinAnsi-safe one declared inside the flat-PDF module that
shadowed it for that module's own callers only. An em-dash or ellipsis typed
in Item 13 printed correctly in the flattened PDF and as a plain hyphen / not
at all in the dynamic XFA PDF — for the same draft. There is now exactly one
definition; the module's local copy was deleted so every caller, inside the
module and out, resolves to it. New assertions: one confirms there is
exactly one declaration in the file (a source-text check that the identifier
merely *appears* cannot tell two same-named functions apart — this is how
the original divergence hid), one renders a sample through both writers and
diffs the result.

**Fixed — medium.** Every Item 10/11 (and Item 3) tile checkbox had a dead
click zone: a real mouse click landing on the small checkbox glyph itself did
nothing, because the browser's native default toggle fired first and the
tile's own `onclick` handler (`tglCb`/`tgl11`/`check10c`/`check10f`) then read
`.checked` and flipped it again, netting zero change with no feedback.
Clicking anywhere else on the same tile worked. `pointer-events:none` on the
checkbox (merged into its existing rule — a second rule with the identical
selector was silently ignored by the runtime cascade during testing, which is
its own small lesson) forces every click through the tile; `tabIndex=-1`,
applied once for all of them in `apply508()`, closes the same gap for
keyboard Space landing on a directly-focused checkbox. No jsdom test can
reproduce the actual browser default-action race (jsdom has no layout
engine), so the real assertion lives in `browser_smoke.js`, dispatching a
genuine `Input.dispatchMouseEvent` at the checkbox's own screen coordinates —
a scripted `.click()`, which is all every existing test used, never touches
this path either way.

**Hardened.** Manage → Reports → Clear Audit Log now asks the operator to
affirmatively confirm the CSV actually downloaded, as a separate step before
the typed `CLEAR` confirmation. `audExport()` cannot detect a cancelled
Save-As or a blocked download — no exception is thrown either way — so the
"export first, or nothing is cleared" guarantee from v183 was weaker than it
read: the log could still be destroyed after an export that silently didn't
happen. This doesn't close that gap in code (no client-side API can), but it
puts a real decision in front of the operator instead of a flag that cannot
detect the failure it exists to catch.

**Fixed.** The workspace-width drag handle had no movement threshold, so a
plain click (no drag) silently converted a named preset like "Reading" into
an unlabeled "Custom" width — `up()` unconditionally read back `--ws-max` and
stored it. A 4px movement floor now distinguishes a click from a drag.

**Changed (comment only).** `ctApplyWsToForm`'s comment claimed it "drives
the real controls" uniformly; text fields there are still plain `.value=`
with no dispatched event, safe today only because every caller re-runs
`run()` immediately after. Reworded so that stops being an invisible
assumption for whoever adds a text field with its own `oninput` side effect.

**Test-only.** Added a real-click regression for `check10c`'s auto-check of
10b (CNWDI requires Restricted Data) — the validation-rule test for the same
combination deliberately bypasses the tile to reach a state the tile itself
cannot produce, so the auto-check side effect had no coverage of its own.

**Not done.** `START_HERE.md`'s Open Items list claimed 12 Item 10/11 boxes
have no cross-item validation rule; four of them (11b, 11c, 11d, 11e) do.
Corrected in that file rather than here.

---

## v183 — Clearing the audit log

**Added.** Manage → Reports → **Clear Audit Log…**

**A copy is written first.** The CSV export runs before the confirmation is
offered, so the confirmation cannot be reached without a file having been
produced. If the export fails, nothing is cleared. Warning someone to take a
backup and trusting them to have done it is not the same as having one.

**The confirmation is typed, not clicked.** It names how many entries will go
and the dates they cover, so the decision is made against what is actually
about to be destroyed rather than against the word "clear". Anything other than
CLEAR leaves the log untouched.

**The cleared log is not empty.** One entry remains: who cleared it, when, how
many entries went and the period they spanned. The history is gone, the fact of
its removal is not — a custody record that can be emptied without trace is
weaker than one showing an acknowledged gap.

**The recovery journal goes with it.** Left in place, startup replay would merge
the cleared entries straight back in. The legacy localStorage copy is removed
in the same step.

**Drafts are untouched**, and there is an assertion for it.

---

## v182 — The stylesheets that never applied

**Fixed.** Three features shipped with their CSS inside a generated report's
template string instead of the document head, so none of it ever applied:

- v167's two-panel independent scrolling
- v180's lifted width cap for template editors
- v181's whole workspace scaling

All three inserted at `rindex('</head>')`. This file contains four `</head>`
tags; three belong to generated report documents, and the last one belongs to
the Contracting Officer Preparatory Package. The rules were inert text in a
JavaScript string — and were being injected into every CO package generated.
The document head is now located as the first `</head>` that is not inside a
`<script>` block.

**Fixed.** `wsApply` writes the width onto the wrapper element rather than
relying on an `!important` rule out-ranking the inline `max-width` the wrapper
is born with. That worked in principle but made the result depend on cascade
order across eight stylesheets, and could not be read back in the harness — so
nothing could prove the width had changed. Auto still clears the inline value
and hands control to the rule, which is what lets it widen while a template
editor is open.

**Fixed.** The drag handle sat at `right:-14px`, outside the wrapper, so at full
window width it fell off-screen. It is now inside the edge.

**Why the tests passed.** Every assertion searched the file for the rule text.
The text was present — in the wrong place. The new assertions read
`getComputedStyle` on real elements: the panel column is flex, the handle is
`col-resize`, and choosing a width changes the wrapper's computed `max-width`.
A source-text assertion cannot tell a live stylesheet from a string literal.

---

## v181 — Scalable workspace

**Added.** Settings gains **Workspace width** — Auto, Reading, Wide, Full
window — and a drag handle on the right edge of the workspace for any width in
between. Double-clicking the handle returns to Auto, so a drag is never a
one-way door. Auto is the default and keeps v180's behaviour: reading width
normally, full width while a template editor is open.

**Added.** **Text size** for the application chrome — 100, 110, 125, 150 per
cent. Applied with `zoom` rather than a font-size cascade, because several
hundred sizes in this file are inline pixel values a cascade cannot reach.

**Design.** One stored value, two controls. Presets store a keyword, dragging
stores a pixel count, and both go through `wsWidthSet`; `wsApply` is the only
reader. The panel reports a dragged width as *custom* rather than pretending a
preset is selected. An assertion fails if either control starts writing its own
copy.

**Deliberately excluded.** The DD-254 facsimile is never resized or zoomed, and
both are switched off for print. It is a reproduction of a printed form, and
scaling it would put what is on screen out of step with what comes out of the
printer. Assertions cover the form sheet and the print path separately.

**Guards.** A width below 760px is clamped rather than accepted; an
unrecognised stored value falls back to Auto; a text size outside 90–175 falls
back to 100.

**Fixed (test).** The assertion that the form sheet is never zoomed matched the
word `.fw` inside the comment explaining that very rule and ran on into the next
rule. It strips comments before scanning now.

---

## v180 — Template editors use the window

**Changed.** The whole dashboard was wrapped at `max-width:1100px`. That is a
reading measure and it suits cards, settings and guidance; it does not suit an
eight-column template editor, which was confined to 1100px however wide the
screen was. While a template editor is open the cap is lifted and the view uses
the window. Everything else keeps the measure that suits it.

**Why this rather than v179's fix.** v179 gave the address field a minimum
width so it could not be crushed. That treated the symptom — the field was
starved because the container was too narrow for its contents, not because the
field was defined badly. Both changes stand: the minimum stops any single field
collapsing, the lifted cap gives the row room in the first place.

**Behaviour.** The cap returns when the editor is left by any route. A failed
save keeps you on the editor and keeps the wide view with it — an editor
rendered back at reading width while still open is the layout this avoids.

**Fixed (test).** The v172 assertion that every editor save routes through one
writer extracted functions with a 400-character cap, so adding a comment to one
of them reported it missing. It now brace-matches. An assertion that fails for
a reason unrelated to what it checks is worse than no assertion.

---

## v179 — Template editor row layout

**Fixed.** The Performance/Sub editor's address field collapsed to a single
character per line. v178 added an Organisation input to a row that already held
eight fixed-width children; the row overflowed its container and the whole
shortfall came out of the address, which was its only flexible child. It now
holds a readable minimum width and the row wraps to a second line rather than
squeezing anything.

**Changed.** Both textareas in that row can be dragged wider as well as taller.
The global rule allows vertical resizing only, which is right for the form
itself but wrong for an address being edited beside seven other fields.

**Note.** The regression was mine, introduced in v178 and not visible in the
assertions, which tested behaviour rather than layout. The four added here test
the layout properties directly, so a future field added to this row fails a
test instead of crushing a neighbour.

---

## v178 — Multi-facility organisations

**Added.** Two ways to add performance locations in bulk. Paste a list of CAGE
codes — `1ABC5;2XY99;3QQ12` — or pick an organisation and get every facility
belonging to it. A large prime may hold dozens of CAGE codes on one DD-254, and
adding them one block at a time was the work this removes.

**Added.** An **Organisation** field on Performance/Sub templates. Selecting an
organisation resolves to every template carrying that name, so there is no
second list of which CAGE belongs to whom. It is also a CSV column, so fifty
facilities can be tagged in one upload rather than typed.

**Design.** Both entry points reduce to one list of codes handed to
`perfExpand`; the organisation picker is only a different way of producing that
list. An assertion fails if either route stops going through it.

**Behaviour.** A known CAGE fills location, CSO, FSO e-mail and classified
mailing address from its template. A code that is not in the templates still
gets a block carrying the code, left visible rather than dropped. Duplicates —
within the paste or already on the form — are skipped and named in the result.

**Fixed.** Performance blocks were never validated. A block holding a CAGE and
nothing else exported as an empty Item 8 row, which mattered little when blocks
were added one at a time and typed into immediately; bulk expansion makes it
easy to create twenty at once. A block with a CAGE but no name or address is
now an error, and one with no cognizant security office a warning. A block with
nothing in it at all is left alone as work in progress.

**Fixed.** `tplPerfUpsert` and the harvest path both replace a stored facility
wholesale, so saving a location back to templates would have silently dropped
its organisation tag. The tag is now inherited the same way the label is.

**Measured, not assumed.** No cap exists anywhere and none was added: the
dynamic XFA form grows its Item 8 rows, and fifty blocks cost about 18 ms of
extra validation per keystroke in jsdom, on a 23 ms baseline. Fifty blocks add
roughly 2.4 KB to a draft.

**Note.** Splitting accepts commas, whitespace and newlines as well as
semicolons, so a column copied out of a spreadsheet pastes straight in.

---

## v177 — Task order templates

**Added.** DD-254 Template Language templates carry a **prime contract** and a
**task order** number. Where a task order has its own DD-254, the template is
named for the task order — which is how someone looks for it — and the numbers
live in fields rather than being read back out of the name.

**Behaviour.** Applying such a template fills the task order field and ticks
the standalone box, so the exported Block 2a reads
`prime | Task Order number`. The prime contract is written to Item 2a **only
when the draft has none**: a template must not quietly replace a contract
number on a form somebody has already started. The check is made against the
workspace being written when there is one, and against the live field when the
template is applied straight to the open form; both cases are asserted.

**Design.** The standalone tick is derived from the task order rather than
stored as its own flag. A template carrying a task order but claiming not to be
standalone would be a contradiction the editor could not display and nobody
could resolve.

**Scope.** Fields appear in the DD-254 Template Language editor only. They ride
in template packs automatically and are offered as CSV columns for round-trip.

**Rebased.** This work was first written against v173 and re-applied to v176
after v174–v176 were found on disk. See the note under v175.

---

## v176 — Fictional phone number in a comment

**Changed.** A real telephone number used as an illustration in a comment about
Item 16e field-width truncation was replaced with a reserved fictional number.
Single comment edit; no behaviour change and no functional difference in the
application script.

*Reconstructed by diff — this entry was written after the fact by comparing
v175 and v176, not recorded when the version shipped.*

---

## v175 — pdf-lib attribution

**Changed.** The pdf-lib block gained a proper MIT attribution header — library
name, version 1.17.1, copyright, author, upstream URL, and why it is embedded
rather than linked. The application script is byte-identical to v174.

**Consequence for review.** The header sits *inside* the pdf-lib `<script>`
block, so the vendored component hash in `rebuild_kit/manifest.json` changed:

| | `01_pdflib.js` sha256 | chars |
|---|---|---|
| v174 and earlier | `5bde366c8a218163` | 525,075 |
| v175 onward | `1cd7d1f51f15de48` | 525,598 |

The library itself is unchanged. This trips the standing rule that a moving
vendored hash means stop and report, so it is recorded here deliberately.
Moving the attribution outside the block would keep the vendored hash provably
equal to upstream; that has not been done.

*Reconstructed by diff — this entry was written after the fact by comparing
v174 and v175, not recorded when the version shipped.*

---

## v174 — Durable templates, safe findings and one official PDF path

**Fixed.** Template editors no longer report *Saved* when only the in-memory
cache changed. The status advances only after IndexedDB confirms the
transaction. A failed write stays visibly unsaved, and the newest library value
is first staged in a synchronous local recovery journal. Startup replays that
journal before clearing it, so closing or crashing during a pending write does
not silently discard the edit.

**Hardened.** Live validation errors and warnings are built with text nodes
instead of interpolated HTML. Operator-controlled phone text and inherited
draft titles are therefore displayed literally and cannot create elements or
event handlers in the application page. Dismissed findings use the same safe
rendering basis.

**Changed.** The flattened/static PDF button was retired. The dynamic XFA DD
Form 254 is now the sole user-facing official-form PDF export. The embedded
flat form and its builder remain internal so the security review split/rebuild
kit keeps its established component layout and the regression suite can still
detect mapping drift; there is no UI route to that builder.

**Testing.** The suite now waits for actual template transactions, exercises
write failure and recovery-journal replay, injects markup probes into both
validation sources, verifies only one official PDF button exists, and builds
the actual dynamic XFA PDF bytes. The real-browser smoke test also verifies a
durable template readback and the dynamic-only export surface.

**Block 2a note.** The dynamic form stores the complete combined contract/task
order value in its XFA data packet. Its official `two_Prime` field is a fixed
91.44 mm-wide, single-line text field with horizontal scrolling disabled and
no maximum-character or auto-fit rule in the template. The data is retained,
but a sufficiently long combined value can be visually clipped by the PDF
viewer. Retiring the static export removes that output's known overflow path;
it does not alter the official XFA field geometry.

---

## v173 — Standalone DD-254 for a task order

**Added.** A checkbox beside the task order field: *This is a standalone DD
Form 254 for the task order above*. When ticked, the exported Block 2a reads

    N00178-24-D-1234 | Task Order 0007

**Design.** The combined value is composed once, in `collect254Data`. Both the
flattened PDF and the XFA packet take their values from that one object, so the
two exports cannot disagree about the field a GCA reads to identify the
contract. An assertion fails if the composition ever appears in more than one
place.

**Deliberately unchanged.** The 2a field itself keeps the bare contract number.
The FAR 4.1603 seventeen-character check reads the field directly, so a
combined value — which will always exceed seventeen characters — never trips
it, with no suppression or special-casing needed. `dd254ExportName` also reads
the field directly, so filenames are unaffected; the task order is already
separately selectable there. The Item 13 `This is in support of effort …`
reference still appears, as requested.

**Testing.** The printed value is read back out of a generated flattened PDF
rather than inferred from the data object that produced it — possible only
because v171 added PDF content extraction.

**Note.** The structure is a deliberate departure from the form's convention
for Block 2a, made with the rules understood.

---

## v172 — Saving template work

**Added.** A **Save now** button and a live state line — *Unsaved changes* /
*Saved 14:32* — in every template editor. All eight kinds (facility, CSO,
performance/sub, certifier, contract type, DD-254 language, standard language,
security managers) share one code path, so none can behave differently.

**Changed.** Every save in the editor now goes through one writer,
`dashTplFlush`. Done, Save now, switching kinds and leaving the editor all call
it, so the state line cannot claim something the store did not do. An assertion
fails if any of those routes starts bypassing it.

**Fixed.** Leaving the editor relied on the 600ms autosave timer still firing.
Opening Settings or opening a draft tore the view down without flushing, and
closing the browser inside that window lost the last keystrokes. Those routes
now flush first, and closing with a write pending flushes and then warns.

**Note.** The autosave already existed; what was missing was any statement that
it had happened. The change is as much about being able to trust the editor as
about persistence.

**Not done.** The state line reports the last write by this tab. It does not
detect a second tab editing the same library — the existing single-tab lock
covers that case separately.

---

## v171 — Item 13 cleanup, durable history and hardened exports

**Fixed.** In Sections per item mode, unchecking an Item 10/11 tile now removes
that item's populated `Reference NNx:` paragraph from the underlying Item 13 in
both layouts. A visible *Put back* action restores the checkbox and the exact
wording. Loading or resetting a draft resets the transition tracker so opening
an existing form cannot be mistaken for an operator uncheck.

**Changed.** The audit history now has its own `audit` object store in the
`dd254_dashboard` database. Each event receives a unique id, is synchronously
journaled before the IndexedDB transaction, and leaves the recovery journal in
place if the write fails. Startup merges and de-duplicates the dedicated store,
the v169/v170 mistaken template-store location, legacy localStorage and the
recovery journal before removing obsolete copies. The 100,000-entry ceiling is
exact and records the span that was trimmed.

**Fixed.** A formula-like CSV value that legitimately begins with one or more
operator-entered apostrophes now round-trips exactly. Import removes only the
single guard added by export.

**Hardened.** Generated worksheet, CO package and notes HTML now encode every
operator-controlled value, declare a restrictive report CSP, and open from a
Blob URL through a `noopener noreferrer` anchor. The previous
`about:blank`/`document.write` path could give generated content a live handle
back into the draft database. Dismissal keys also moved from a collision-prone
32-bit hash to an exact UTF-16 key while still recognizing old keys.

**Testing.** The suite now extracts representative Blocks 2a, 6a and 13 values
from the actual flattened PDF instead of proving only that bytes were emitted.
A dependency-free Chrome/Edge smoke test clicks the real Settings controls and
Item 10f tile, then verifies removal and one-click undo in the browser engine.

---

## Tooling changes in the same period

Not versioned with the build, but changed alongside it.

- `split.py` defaulted to `DD254_Interactive_v149.HTM` and had to be remembered
  as a separate step; `manifest.json` drifted three versions stale, so the
  documented verification procedure failed on the authentic file. It now
  discovers the newest build.
- Both scripts sorted builds lexically. `sorted(['v99','v168'])[-1]` returns
  `v99`. Now sorted on the extracted version number, in one place.
- `BUILD_FACTS.md` and `manifest.json` published **different SHA-256 values for
  the same vendored pdf-lib** — one hashed the trimmed block, the other did
  not. Standardised on untrimmed, because that basis is load-bearing for the
  byte-identical rebuild.
- `make_build_facts.py` is now the single entry point: it regenerates
  `BUILD_FACTS.md` and refreshes `manifest.json` from one read of one file.
- The v171 verification exposed a Windows-only round-trip defect in
  `rebuild.py`: text-mode output rewrote the reconstructed byte stream even
  though every part hash was unchanged. The final HTML is now UTF-8 encoded
  once and written in binary mode. The manifest did not move; the authentic
  v171 build now rebuilds byte-identically on Windows.

---

## What was not done

- **v171 is live-browser verified**, but the deleted intermediate artifacts
  v162–v169 were not opened one by one. v171 exercises the current Settings and
  Item 13 paths that supersede them.
- **Generated report pop-ups were security-tested as documents and openers,**
  but were not each manually printed from a visible browser session.
- **Advisory findings do not replace blocking validation.** v188 adds broader
  Item 10 and 11 cross-checks, but intentionally leaves them informational
  until the cited rule, local facts and desired enforcement are separately
  approved.
- **The v188 demo is a training build.** Its demo-only helpers are not present
  in the official file and do not change the DD Form 254 output.
- **A reference finding can be set aside with an audited reason** when guidance
  legitimately mentions an unchecked sibling Item. No blanket exception was
  added that would hide a real reverse-reference error.
