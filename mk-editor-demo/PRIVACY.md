# Public demo boundary

## Included

- Clean-room HTML, CSS, and presentation-only JavaScript written for this public tour.
- A synthetic carton diagram.
- Two screenshots of the actual built interface, each using synthetic green-shape/title-card fixtures.
- Browser tests and a fail-closed repository boundary check.

## Excluded

- MK Editor application source or compiled renderer.
- Electron package, WASM/ONNX files, models, adapters, or provider integrations.
- Product templates, reference artwork, internal reports, or private Git history.
- Customer data, local filesystem paths, credentials, tokens, or API keys.

## Technical limit

Anything executed in a visitor's browser can be downloaded and inspected. This demo protects the product by excluding its implementation entirely. A future real web service would need proprietary behavior behind a private, authenticated server; GitHub Pages cannot keep backend logic or secrets.
