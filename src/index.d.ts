export interface ExposureScoreOptions {
  /** Weight applied to the fraction of clipped (crushed/blown) pixels. A finite number, 0 or more. Default: 6. */
  clipWeight?: number;
  /** Weight applied to how far the mean brightness deviates from mid-gray. A finite number, 0 or more. Default: 1.4. */
  deviationWeight?: number;
}

export interface ExposureInfo {
  score: number;
  mean: number;
  clippedShadowsRatio: number;
  clippedHighlightsRatio: number;
  verdict: 'underexposed' | 'overexposed' | 'ok';
}

/**
 * Computes a 0-1 exposure score for an image. 1 means well-balanced
 * exposure; 0 means heavily under- or over-exposed.
 */
export function getExposureScore(
  input: string | Buffer | Uint8Array,
  options?: ExposureScoreOptions
): Promise<number>;

/**
 * Returns the exposure score plus the underlying statistics and a verdict.
 * The verdict is 'ok' at a score of 0.5 or more. Below that it depends only on
 * the mean: 'underexposed' under 128, otherwise 'overexposed'.
 */
export function getExposureInfo(
  input: string | Buffer | Uint8Array,
  options?: ExposureScoreOptions
): Promise<ExposureInfo>;

/**
 * Determines whether an image is poorly exposed relative to a threshold,
 * a number from 0 to 1. Default: 0.5.
 */
export function isPoorlyExposed(
  input: string | Buffer | Uint8Array,
  threshold?: number,
  options?: ExposureScoreOptions
): Promise<boolean>;
