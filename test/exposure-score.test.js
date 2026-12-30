import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { getExposureScore, getExposureInfo, isPoorlyExposed } from '../src/index.js';

function makeFlatJpeg(gray) {
  const raw = Buffer.alloc(64 * 64, gray);
  return sharp(raw, { raw: { width: 64, height: 64, channels: 1 } }).jpeg({ quality: 100 }).toBuffer();
}

test('a mid-gray image scores well', async () => {
  const buffer = await makeFlatJpeg(128);
  const score = await getExposureScore(buffer);
  assert.ok(score > 0.8, `expected > 0.8, got ${score}`);
});

test('a near-black image scores poorly and is classified underexposed', async () => {
  const buffer = await makeFlatJpeg(2);
  const info = await getExposureInfo(buffer);
  assert.ok(info.score < 0.2, `expected < 0.2, got ${info.score}`);
  assert.equal(info.verdict, 'underexposed');
});

test('a near-white image scores poorly and is classified overexposed', async () => {
  const buffer = await makeFlatJpeg(253);
  const info = await getExposureInfo(buffer);
  assert.ok(info.score < 0.2, `expected < 0.2, got ${info.score}`);
  assert.equal(info.verdict, 'overexposed');
});

test('brightness moving away from mid-gray monotonically lowers the score', async () => {
  const mid = await getExposureScore(await makeFlatJpeg(128));
  const dim = await getExposureScore(await makeFlatJpeg(70));
  const dark = await getExposureScore(await makeFlatJpeg(20));

  assert.ok(mid > dim, `expected mid (${mid}) > dim (${dim})`);
  assert.ok(dim > dark, `expected dim (${dim}) > dark (${dark})`);
});

test('isPoorlyExposed respects the threshold', async () => {
  const darkBuffer = await makeFlatJpeg(5);
  const midBuffer = await makeFlatJpeg(128);

  assert.equal(await isPoorlyExposed(darkBuffer, 0.5), true);
  assert.equal(await isPoorlyExposed(midBuffer, 0.5), false);
});

test('getExposureInfo reports clipping ratios', async () => {
  const info = await getExposureInfo(await makeFlatJpeg(0));
  assert.ok(info.clippedShadowsRatio > 0.9, `expected > 0.9, got ${info.clippedShadowsRatio}`);
  assert.equal(info.clippedHighlightsRatio, 0);
});

test('accepts a file path', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'exposure-score-'));
  const filePath = join(dir, 'gray.jpg');
  try {
    await writeFile(filePath, await makeFlatJpeg(128));
    const score = await getExposureScore(filePath);
    assert.ok(score >= 0 && score <= 1);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('rejects unsupported input types', async () => {
  await assert.rejects(() => getExposureScore(12345), TypeError);
});

test('rejects weights that cannot give a score', async () => {
  const dark = await makeFlatJpeg(60);
  for (const name of ['clipWeight', 'deviationWeight']) {
    const message = new RegExp(`options\\.${name}`);
    for (const weight of [-1, NaN, Infinity]) {
      await assert.rejects(() => getExposureScore(dark, { [name]: weight }), { name: 'RangeError', message });
      await assert.rejects(() => getExposureInfo(dark, { [name]: weight }), { name: 'RangeError', message });
      await assert.rejects(() => isPoorlyExposed(dark, 0.5, { [name]: weight }), { name: 'RangeError', message });
    }
    for (const weight of ['6', true, {}]) {
      await assert.rejects(() => getExposureScore(dark, { [name]: weight }), { name: 'TypeError', message });
    }
  }
});

test('rejects a threshold that is not a number from 0 to 1', async () => {
  const black = await makeFlatJpeg(0);
  for (const threshold of [-0.1, 50, NaN, Infinity]) {
    await assert.rejects(() => isPoorlyExposed(black, threshold), { name: 'RangeError', message: /threshold/ });
  }
  for (const threshold of ['0.5', null, { clipWeight: 6 }]) {
    await assert.rejects(() => isPoorlyExposed(black, threshold), { name: 'TypeError', message: /threshold/ });
  }
});

test('rejects options that are not an object with a clear message', async () => {
  const mid = await makeFlatJpeg(128);
  for (const options of [null, 0.5, '6']) {
    const expected = { name: 'TypeError', message: /options must be an object/ };
    await assert.rejects(() => getExposureScore(mid, options), expected);
    await assert.rejects(() => getExposureInfo(mid, options), expected);
    await assert.rejects(() => isPoorlyExposed(mid, 0.5, options), expected);
  }
});

test('keeps accepting zero weights, the ends of the threshold and missing values', async () => {
  const dark = await makeFlatJpeg(60);
  const score = await getExposureScore(dark);
  assert.equal(await getExposureScore(dark, { clipWeight: 0, deviationWeight: 0 }), 1);
  assert.equal(await getExposureScore(dark, { clipWeight: undefined, deviationWeight: null }), score);
  assert.equal(await isPoorlyExposed(dark, 0), false);
  assert.equal(await isPoorlyExposed(dark, 1), true);
  assert.equal(await isPoorlyExposed(dark, undefined, undefined), true);
});
