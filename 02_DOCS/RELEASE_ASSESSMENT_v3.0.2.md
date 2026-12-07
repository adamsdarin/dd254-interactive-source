# DD254 Interactive v3.0.2 - Unbatch

7 December 2026. Internal Tool v2.183. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| Unbatch on the batch header | A batch made by mistake, or no longer wanted, goes in one click | Asks first; requests are untouched apart from leaving the batch |
| Unbatch in the selection bar | Requests leave a batch without opening the Batch dialog | Only batched requests are affected; says so when none is |
| Holds kept on unbatch | No request silently loses a hold | The batch hold becomes the request's own; Release batch clears them all |
| Cards in a batch stacked | Batches read like the rest of the dashboard | CSS only |

## Why

**The owner's request.** "There needs to be a way to 'unbatch', as well as
batch." Taking requests out was only an option inside the Batch dialog, shown
only when the selection was already batched. Shown the result, the owner
asked to stack the cards inside a batch too ("yes, stack them and publish
v3.0.2"): v3.0.1 had stacked the main list but not the batches.

**Unbatching releases nothing.** A batch hold is a real reason a request is
waiting. Dropping it because the request left a batch would clear a hold no
one decided to clear, so the hold stays, as the request's own.

**One path out.** The header, the selection bar and the dialog all go through
one function, so they behave and log the same way.

## Verification

- **1730 assertions, 0 failures**; nine are new (section 165) and none was
  restated.
- The batch headers, the selection bar and the confirmation for a held batch
  were photographed in headless Chrome with fictional data.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib is
  the unmodified upstream release; both builds pass the native-browser smoke
  test.

## Limits

- Unbatching cannot be undone in one step; batch the requests again.
- A hold kept from a batch is cleared request by request once its batch is
  gone.
