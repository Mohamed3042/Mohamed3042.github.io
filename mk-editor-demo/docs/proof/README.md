# Verification evidence

## Fail-first boundary

Before the public files existed, the boundary check exited `1` and reported nine `PUBLIC_BOUNDARY_RED missing required public file` failures.

After implementation, the same check plus its planted-leak self-test reported:

```text
PUBLIC_BOUNDARY_SELFTEST_OK planted_product_source=rejected
PUBLIC_BOUNDARY_OK files=19 text=12 assets=7 private_code_exact_matches=0
```

## Rendered browser acceptance

The browser check covers desktop, mobile, Arabic RTL, all four review states, all three workspaces, reduced motion, touch-target size, horizontal overflow, and browser/request errors.

```text
BROWSER_DEMO_OK checks=13 desktop=1440x1000 mobile=390x844 external_requests=0 errors=0
```

- [Desktop capture](desktop.png)
- [Arabic RTL capture](arabic-desktop.png)
- [Mobile capture](mobile.png)
- [Machine-readable report](browser-report.json)

All captures use only a synthetic carton or synthetic green-shape/title-card fixtures; they contain no customer data.
