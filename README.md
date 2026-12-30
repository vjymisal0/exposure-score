# exposure-score

[![npm version](https://img.shields.io/npm/v/exposure-score.svg)](https://www.npmjs.com/package/exposure-score)
[![npm downloads](https://img.shields.io/npm/dm/exposure-score.svg)](https://www.npmjs.com/package/exposure-score)
[![CI](https://github.com/vjymisal0/exposure-score/actions/workflows/ci.yml/badge.svg)](https://github.com/vjymisal0/exposure-score/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Detect over- or under-exposed photos. Returns a 0-1 score (1 = well-exposed) using luminance histogram analysis - crushed shadows, blown highlights, and overall brightness deviation.

Companion to [`blur-score`](https://www.npmjs.com/package/blur-score): together they cover the two most common "is this photo actually usable" checks for upload pipelines.

## Module format

This package supports both ESM and CommonJS. CommonJS calls return the same Promises as the ESM API.

## Install

```bash
npm install exposure-score
```

Requires Node.js >= 20.9. Uses [`sharp`](https://sharp.pixelplumbing.com/) internally.

## Usage

```js
import { getExposureScore, getExposureInfo, isPoorlyExposed } from 'exposure-score';

const score = await getExposureScore('photo.jpg'); // e.g. 0.7265625

const info = await getExposureInfo('photo.jpg');
// { score: 0.7265625, mean: 103, clippedShadowsRatio: 0, clippedHighlightsRatio: 0, verdict: 'ok' }

if (await isPoorlyExposed('photo.jpg', 0.5)) {
  console.warn('This photo is under- or over-exposed.');
}
```

All functions accept a file path (`string`), an `http(s)` URL (`string`), or image bytes (`Buffer` / `Uint8Array`).

## API

### `getExposureScore(input, options?)`

Returns `Promise<number>` - a 0-1 exposure score.

### `getExposureInfo(input, options?)`

Returns `Promise<{ score, mean, clippedShadowsRatio, clippedHighlightsRatio, verdict }>` where `verdict` is `'underexposed' | 'overexposed' | 'ok'`.

The verdict is `ok` at a score of 0.5 or more; this cutoff is fixed. Below it, the verdict depends only on the mean: `underexposed` under 128, otherwise `overexposed`. A fairly dark photo with large blown highlights is therefore called `underexposed`, so check the two clipping ratios as well.

### `isPoorlyExposed(input, threshold?, options?)`

Returns `Promise<boolean>` - `true` when the score is below `threshold` (default `0.5`, from 0 to 1).

### Options

- `clipWeight` (default `6`): how heavily clipped (crushed-black or blown-white) pixels penalize the score.
- `deviationWeight` (default `1.4`): how heavily the mean brightness deviating from mid-gray penalizes the score.

Both must be finite numbers, 0 or more. `0` turns that check off.

All functions reject with a `TypeError` when `options`, a weight or `threshold` has the wrong type, and with a `RangeError` when a number is out of range.

## How it works

1. The image is converted to grayscale.
2. Mean luminance and the fraction of near-black (`<= 4`) and near-white (`>= 251`) pixels are computed.
3. Each signal becomes a penalty from 0 to 1, and `score = 1 - the larger penalty`.

## Limitations

Transparent pixels count with the color stored under them, which is often black. Flatten a cut-out onto a background first.

Exposure scores are histogram-based signals and do not understand scene intent, subject lighting, or artistic exposure.

This measures brightness distribution, not photographic intent. A genuinely high-key photo (bright, airy, white background - common in product photography) or a low-key photo (dark, moody) can score low even though it was shot that way on purpose. In testing, a bright stock photo of light-colored flowers on a white background scored 0.09 ("overexposed") in its original, unaltered form, purely because its mean brightness sits far from mid-gray - not because it lost detail to clipping. If your images are intentionally high-key or low-key, tune `deviationWeight` down (or rely on the clipping ratios in `getExposureInfo` instead of the combined score, since clipping is a much less ambiguous signal of a genuine problem).

## License

MIT

## Support

[Sponsor this project on GitHub](https://github.com/sponsors/vjymisal0) or [buy me a coffee](https://buymeacoffee.com/vjymisal0).
