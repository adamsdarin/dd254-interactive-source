# DD254 Interactive v2.28.0 - Batches

6 December 2026. Internal Tool v2.180. Single HTML file; existing browser storage.

## Changes and user benefit

| Change | Concrete reduction in work | Safeguard |
| --- | --- | --- |
| Batch one person's requests under a header | No more renaming requests "B1", "B2" to tell one submission from the next | One requestor per batch; mixed or anonymous selections are refused by name |
| Automatic name, editable | Batches are told apart by number and date without typing | Blank rename returns to the automatic name |
| Move between batches, take out | A request sent in the wrong batch is fixed in two clicks | Only that requestor's batches are offered |
| Hold and release the batch | A submission waiting on the requestor is parked once, not request by request | Release leaves Blocked any request with its own open hold, and says which |
| Selection-bar buttons readable | Issue, Batch, Export and Clear can be read at a glance | Base `.dash-btn` colour; buttons with their own colour keep it |

## Why

**The owner's request.** "Often one person will submit a bunch of requests,
they'll sit in a holding pattern and submit a new batch, i need a way to
organize those rather than renaming the request B1 and B2." Asked how, the
owner chose: select cards and press Batch; grouped under a header; named
automatically and editable; hold and release, and move between batches. A
batch report was offered and not chosen.

**A batch is one person's.** The requestor e-mail is the key, so batches
number per person and a selection that mixes people is refused rather than
guessed at.

**The batch hold is its own hold.** Holding a batch adds a hold tagged with the
batch to each open request, beside any the request already has. Releasing the
batch closes only those, so a request blocked for its own reason stays blocked.

**Logged.** Batching, moving, renaming, holding and releasing are written to
the audit log of every request touched.

## Verification

- **1720 assertions, 0 failures**; thirteen are new (section 164) and none was
  restated.
- The selection bar was photographed in light and dark themes after the
  owner reported its buttons unreadable.
- The batched dashboard and the Batch dialog were photographed in headless
  Chrome with fictional data.
- All five gates pass; the rebuild kit round-trips byte-identically; pdf-lib is
  the unmodified upstream release; both builds pass the native-browser smoke
  test.

## Limits

- A batch needs a requestor e-mail on each request.
- There is no batch report; the batch shows on the dashboard and in each
  request's audit log.
- Issued, Cancelled and Skipped requests are not put on hold by Hold batch.
