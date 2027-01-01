# DD254 Interactive v3.7.0 - Block 13 from a printed DD-254

1 January 2027. Internal Tool v2.201. Single HTML file; existing browser storage.

## Change and user benefit

| Change | Benefit | Safeguard |
| --- | --- | --- |
| Block 13 is read from a copy printed to PDF | The longest item need not be retyped | Nothing else is read; the preview shows the text and tells the preparer to compare it with the PDF |
| Carriage returns in an imported form become line breaks | Paragraphs stay apart on screen | The words are not changed |

## Why

The owner, 1 January 2027, asked whether a signed or printed DD-254 can be read, then
"yes" to reading Block 13 from printed copies. A signature is added to the file
and leaves the form data in it. Printing drops the data and keeps the page.

## How it is kept safe

- It reads text only, with the PDF library already in the tool. No new library,
  no network, and the PDF is not kept.
- Checkboxes are not guessed at: on a printed page they are only drawings.
- A copy marked above CUI is refused. Item 1a saying Secret is not a marking.
- Text drawn invisible, such as the hidden layer behind a scan, is not read.
- A page with an unreasonable number of drawing steps is refused.

## Verification

- **1959 assertions, 0 failures** on the stamped build. Section 195 is new (9).
- A made-up signed form with 6,300 characters in Block 13 was printed from
  Acrobat with Microsoft Print to PDF. All 6,300 came back the same. So did
  copies of that print rewritten by LibreOffice and by another PDF library.
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.

## Limits

- Paragraph breaks are worked out from the page. A line that ends near the right
  edge can be joined to the next, and a blank line at a page break is a guess.
- Only the 2018 form's layout was tried. Adobe's own PDF printer, several pages
  to a sheet, and older editions of the form were not.
- A form signed in Acrobat with a real certificate has not been tried. The signed
  test form used a throwaway certificate, which Acrobat marked invalid.
- The limits listed for [v3.6.4](RELEASE_ASSESSMENT_v3.6.4.md) still apply.
