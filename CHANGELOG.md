# Changelog

## 1.1.0

- Stricter checks: `clipWeight` and `deviationWeight` must now be finite numbers, 0 or more, and `threshold` a number from 0 to 1. A wrong type, including a number written as text, rejects with a `TypeError` and a number out of range with a `RangeError`. Before, a `NaN` weight returned a `NaN` score, a negative weight could score a dark photo 1, and `isPoorlyExposed` always gave `false` for a threshold that was `NaN`, `null` or an options object, so black photos passed.
- `options` that is `null` or not an object rejects with a clear `TypeError`. Before, `null` crashed and a number was ignored.
- README: the package needs Node.js 20.9 or later, not 18. The sample score now matches its mean, the score uses the larger of the two penalties, and there are new notes on how the verdict is chosen and on transparent pixels.
- Set the package homepage to https://exposure-score.vijaymisal.tech.

## 1.0.10

- Raise `engines.node` to `>=20.9.0`. The `sharp` 0.35 dependency already required Node 20.9.0, so Node 18 never worked; the field now says so.
- Update sharp to 0.35.6.
- README follows the package standard: default badge style, License and Support sections.

## 1.0.9

- Set the npm `author` field to Vijay Misal (https://github.com/vjymisal0).

## 1.0.6

- Security: bumped `sharp` to 0.35.5 to fix CVE-2026-96889 (GHSA-wq5f-xc86-pv6w) in its bundled librsvg.

## 1.0.5

- Upgraded Sharp to include current security fixes.

## 1.0.4

- Expanded API documentation and documented limitations.

## 1.0.3

- Added CommonJS compatibility without changing the ESM API.

## 1.0.0

- Documented package metadata and release baseline.
