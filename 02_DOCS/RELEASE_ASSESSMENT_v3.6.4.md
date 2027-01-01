# DD254 Interactive v3.6.4 - Importing a DD-254 filled in on the official form

1 January 2027. Internal Tool v2.200. Single HTML file; existing browser storage.

## Change and user benefit

| Change | Benefit | Safeguard |
| --- | --- | --- |
| Items 1a and 1b of an imported form read as levels, not numbers | The preparer sees Secret / None, not 2 / 4 | Still recorded and shown only, never written to a form; an unknown value is shown as written |
| Form data kept as one block is read | A fillable DD-254 is no longer refused as having none | A file with no form data is still refused with the reason |

## Why

Both were suspected from the source and listed in HANDOFF until a real file
could be tried. The owner, 1 January 2027, asked for a made-up one instead. It was
filled from the official blank form's own data and confirmed both. The earlier
tests imported only this tool's own export, which writes levels as words.

## Verification

- **1950 assertions, 0 failures** on the stamped build. Section 194 is new (6).
  On v3.6.3, the tests of these faults fail.
- Two made-up forms were opened in Acrobat. The one holding 2 and 4 shows Secret
  and None (See instructions). The tool's export, which holds the words, shows
  Secret and None, so the export was left alone.
- All gates pass; the rebuild kit round-trips byte-identically; pdf-lib is the
  unmodified upstream release; both builds pass the native-browser smoke test.

## Limits

- The test forms were filled by script. None was filled in and saved by a person
  in Acrobat.
- The limits listed for [v3.6.3](RELEASE_ASSESSMENT_v3.6.3.md) still apply.
