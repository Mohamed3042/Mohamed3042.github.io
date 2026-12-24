# Sheep Business Management System — Public Tour

[Open the live demo](https://mohamed3042.github.io/sheep-business-management-demo/) · [View the repository](https://github.com/Mohamed3042/sheep-business-management-demo)

A public, read-only walkthrough of Mohamed Mahmoud's Arabic-first flock-operations product. It demonstrates the usage loop with permanently labeled rendered screenshots and synthetic data.

## What this repository contains

- A static bilingual tour for GitHub Pages.
- Three public-safe product views: daily dashboard, flock ledger, and audit history.
- Qualified v4.0.0 release evidence and explicit claim boundaries.
- Presentation-only HTML, CSS, and JavaScript.
- A [dated claim receipt](EVIDENCE.md) and reproducible public-boundary checks.

## What it does not contain

The product application source, business-rule and data-model implementation, database, operational records, installers, signing material, release packages, and private Git history are not distributed here.

The browser necessarily receives this tour's presentation files. They are independent from the private product implementation.

## Evidence scope

- `v4.0.0` release scope.
- `10` QR-headed Arabic A4 forms feeding a local, review-first OCR workflow.
- `18/18` local verification suite for v4.0.0; a separate packaged-app smoke also passed.
- All visible flock records are synthetic.

This demo does not claim live-farm deployment, real-world savings, veterinary authority, perfect OCR for every handwriting style, or public product-source access.

## Run locally

```powershell
python -m http.server 51237
```

Open `http://127.0.0.1:51237/`.

## Verify the public boundary

```powershell
node tools/verify-demo.mjs
```

This static gate checks the sealed file allowlist, exact approved image hashes, metadata, required HTML/CSS affordances, and forbidden product artifacts. It does not render the page.

## Verify rendered behavior

With the local server running and Python Playwright plus an installed Chrome or Edge available:

```powershell
$env:SBMS_DEMO_URL='http://127.0.0.1:51237'
$env:SBMS_PROOF_PREFIX='local'
python tools/browser_check.py
```

The browser gate renders desktop and mobile Arabic/English views, exercises the keyboard tabs and skip link, checks reduced motion, and fails on overflow, console errors, failed requests, or external requests.

## Copyright

Copyright © 2026 Mohamed Mahmoud. All rights reserved. No license to the private product or this presentation is granted by publication of this repository.

The bundled Readex Pro font subsets are separately licensed under the SIL Open Font License, Version 1.1; see `assets/Readex-Pro-OFL.txt`.
