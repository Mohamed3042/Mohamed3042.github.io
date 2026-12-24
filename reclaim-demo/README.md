# Reclaim — public product tour

**[Open the interactive demo](https://mohamed3042.github.io/reclaim-demo/)**

Reclaim turns a full drive into one reviewable list: scan, see the heaviest items,
select deliberately, review the exact paths, and watch free space move.

This public repository contains only a purpose-built browser simulator with
synthetic data. The production filesystem scanner, protection rules, deletion
engine, desktop host, executable, and source history remain private.

## What visitors can try

1. Run a simulated whole-drive scan.
2. Filter and sort a synthetic storage inventory.
3. Select reviewable cache entries while a protected system row stays locked.
4. Review exact fake paths before simulating a move to the Recycle Bin.
5. See the drive map and free-space figure update.

Nothing on the page can inspect or change the visitor's computer. See
[PRIVACY.md](PRIVACY.md) for the complete boundary.

## Measured product profile

The simulator uses a measured Reclaim performance profile as presentation data:

| Platform | Scope | Measured scan |
|---|---:|---:|
| Windows / NTFS | 1.86 TB, 2.62 million files | 3.7 s warm; 9–12 s cold |
| macOS / APFS | about 1.77 million files | 54.17 s scanner time |

These are machine-specific measurements, not universal speed claims. The folders,
paths, safety states, and cleanup result shown in the public tour are synthetic.

The longer engineering story is available in the
[portfolio case study](https://mohamed3042.github.io/flagship-portfolio/en/work/reclaim/).

## Local preview

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173`.

## Verification

```powershell
python scripts/verify_public_demo.py
```

The gate allowlists every public path, scans the working tree and complete Git
history for production file types, private paths, credentials, and production
identifiers, and rejects browser network/filesystem APIs.

Browser proof is exercised separately with Playwright against installed Chrome.

## Access to the real app

The production application is not distributed from this repository. The current
public surface is an evaluation tour, not a download page.
