# Build facts — generated, do not hand-edit

Produced by `01_TOOL/make_build_facts.py` on 2026-12-07.
The documents stream reads this instead of asking for numbers.

| | |
|---|---|
| **File** | `DD254_Interactive_v3.0.2.HTM` |
| **Tool version** | `2.183` |
| **Size** | 1,900,454 bytes |
| **SHA-256** | `77f30ca38dc6cdd02a24a94df83b5c4cb1524bbd6ff2612c8c0654a4843b19ce` |
| **Regression assertions** | 1730 |

## Component split

Share is of the shipped file, so it is measured on what actually occupies the
file. The two forms are stored base64-encoded, which is larger than the PDF you
would download; both figures are given so neither is misleading.

| Component | In the file | Decoded | Share of file |
|---|---|---|---|
| pdf-lib (MIT) | 525,667 UTF-8 bytes | — | 27.7% |
| DD Form 254, flat | 0 chars | 0 bytes | 0.0% |
| DD Form 254, dynamic XFA | 76,004 chars | 57,002 bytes | 4.0% |
| **Application code** | **1,095,727 UTF-8 bytes** | — | **57.7%** |
| Markup and CSS | 203,056 UTF-8 bytes | — | 10.7% |

Not the author's code: **31.7%** of the file.

## Component hashes

```
pdf-lib block (as embedded) 1cd7d1f51f15de482b8e9cb7712539632a0ddefc289aa93fea9f2b145f78c9fb
DD254_XFA_B64   (decoded)   15548b91fa625b015b98221cd3d5933138bf81ad4848d43a34864f886af23d01
```

## If the assertion count says NOT RUN

Run the suite and save its output first, then regenerate:

```
cd 01_TOOL && node dd254_regression.js > TEST_RESULT.txt && python3 make_build_facts.py
```

## What to update in the documents stream

- Security fact sheet — filename, size, SHA-256, assertion count, component table
- Rebuild guide — same
- Rebuild manifest — refreshed automatically by this script; no separate step
- User manual — only if user-visible behaviour changed
