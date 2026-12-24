# MK Editor Studio Demo

[Open the live demo](https://mohamed3042.github.io/mk-editor-demo/)

This is the public, guided demonstration for **MK Editor**—an Arabic-first, offline desktop studio for packaging, image, and video work.

## Public boundary

This repository contains only:

- an original presentation-only webpage;
- a synthetic carton walkthrough;
- two rendered workspace screenshots using synthetic fixtures;
- public documentation and verification scripts.

It does **not** contain the desktop product source, production bundle, models, adapters, templates, artwork masters, customer files, API keys, or private repository history. The walkthrough simulates the review flow; it is not the production editor running in a browser.

Browser-delivered code is always inspectable. Keeping the real product private therefore means not shipping its implementation to the browser at all—not minifying or hiding it.

## Run locally

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173`.

## Verify

Run the server in one terminal:

```powershell
python scripts\verify_public_boundary.py --self-test
python -m http.server 4173 --bind 127.0.0.1
```

Then run the rendered browser acceptance in another terminal:

```powershell
$env:MK_DEMO_URL = "http://127.0.0.1:4173"
python tests\test_demo.py
```

The local private-source audit can additionally compare exact code hashes:

```powershell
$env:PRIVATE_MK_EDITOR = "D:\private\mk-editor"
python scripts\verify_public_boundary.py --private-source $env:PRIVATE_MK_EDITOR
```

Measured screenshots and the machine-readable browser report are in [`docs/proof`](docs/proof/README.md).

## Ownership

Copyright © 2026 Mohamed Mahmoud. No license is granted for the private MK Editor product. This public repository does not grant rights to unpublished product code, assets, or branding.
