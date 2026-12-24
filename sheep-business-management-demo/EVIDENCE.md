# Dated claim receipt

Checked on 2026-09-04 against the private upstream v4.0.0 tag and contemporaneous release receipts. The underlying product source and release artifacts are intentionally not copied into this public repository.

| Public claim | Status | Evidence boundary |
|---|---|---|
| `v4.0.0` release scope | VERIFIED | The private upstream release/tag metadata identifies v4.0.0. |
| `10` QR-headed Arabic A4 forms | VERIFIED | The private v4.0.0 source contract asserts exactly ten templates with QR payloads. |
| Review-first local OCR intake | VERIFIED WITH BOUNDARY | The v4 workflow performs OCR locally, keeps output as a draft, and requires review before an operational change. A real handwritten sheet was not proven end to end. |
| `18/18` local verification suite | VERIFIED | The v4.0.0 eighteen-step verification suite passed locally. A separate packaged-app smoke also passed. This is not a claim about packaging inside the suite, GitHub Actions, or a live farm deployment. |
| `85` animals shown | ILLUSTRATIVE | This is the synthetic dashboard total: 50 ewes, 10 rams, and 25 counted lambs. It is not a claim that 85 individually numbered records or any customer/live-farm metric are shown. |
| Atomic reviewed intake | VERIFIED | Selected reviewed drafts apply in one transaction or none do, with inspectable history. A single health row may intentionally yield more than one action. This does not claim notarization, regulatory certification, or immutable external storage. |

## Public-demo verification

`node tools/verify-demo.mjs` verifies this repository's publication boundary: required files, approved image hashes, image metadata, browser-facing code, and forbidden artifact types. It does not independently prove private-product claims.

The browser check separately measures English and Arabic layout, keyboard interaction, reduced motion, console errors, failed requests, and horizontal overflow on rendered desktop and mobile pages.

## Not claimed

This demo does not claim live-farm deployment, real-world savings, veterinary authority, perfect OCR for every handwriting style, a green hosted CI run, or public access to the product implementation.
