# Reclaim public demo

## What

A separate public GitHub Pages simulator now demonstrates Reclaim's scan → see →
review → reclaim loop with fixed synthetic data while the production engine and
source history remain private.

## Proof

- Fail-first privacy gate: `PUBLIC_DEMO_GATE_RED failures=3` before the demo files
  and Git history existed.
- Pre-commit gate: `PUBLIC_DEMO_GATE_GREEN paths=16 history_blobs=0
  private_engine_files=0`.
- First-commit history gate: `PUBLIC_DEMO_GATE_GREEN paths=16 history_blobs=16
  private_engine_files=0`; the same gate passed in
  [GitHub Actions](https://github.com/Mohamed3042/reclaim-demo/actions/runs/33832454678).
- Rendered browser result: `BROWSER_SMOKE_GREEN desktop=1440x1050
  mobile=390x844 reclaimed=74.4GB external_requests=0 console_errors=0
  overflow=0`, repeated against the public Pages URL.
- Decoded proof frames: desktop `1440 × 4210`; phone `390 × 5845`.
- Public delivery: HTTP `200`, `text/html; charset=utf-8`, with the served
  `index.html` Git blob `3ab4e0bbeb72f054b3cf108ff927fe885cce6e05`
  byte-identical to the committed page.

## Boundary

This is an evaluation simulator, not the production scanner. It cannot inspect or
change a visitor's files, and the real executable is not distributed here.

## Shots

- `reclaim-demo-desktop.png` — live synthetic inventory and the four-step product loop.
- `reclaim-demo-mobile.png` — the same shipped page at a 390 × 844 touch viewport.

## LinkedIn paste

Built a public, hands-on product tour for Reclaim without publishing its proprietary
filesystem engine. Visitors can try the complete review flow against synthetic data;
the page has no backend, telemetry, filesystem permission, or delete capability.

## Surfaces

- [x] Public repository — https://github.com/Mohamed3042/reclaim-demo
- [x] GitHub Pages — https://mohamed3042.github.io/reclaim-demo/
- [ ] Project proof book
- [ ] Portfolio cross-link
- [ ] LinkedIn (owner posts manually)
