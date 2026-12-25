export type Bucket = { size: number; perSecond: number; tokens: number; at: number };

/** Tokens drip back over time. A bucket never holds more than its size. */
export function level(bucket: Bucket, now: number) {
  const back = ((now - bucket.at) / 1000) * bucket.perSecond;
  return Math.min(bucket.size, bucket.tokens + back);
}

/**
 * Takes one token for a request. Returns the bucket as it is afterwards,
 * so it can live in a database row and two servers can share it.
 */
export function take(bucket: Bucket, now: number) {
  const tokens = level(bucket, now);
  const allowed = tokens >= 1;
  return {
    allowed,
    waitMs: allowed ? 0 : Math.ceil(((1 - tokens) / bucket.perSecond) * 1000),
    bucket: { ...bucket, tokens: allowed ? tokens - 1 : tokens, at: now },
  };
}
