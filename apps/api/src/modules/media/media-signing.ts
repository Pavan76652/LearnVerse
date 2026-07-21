import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../../config/env.js';

/** Signed media content URLs stay valid for 6 hours (covers long lesson sessions). */
const MEDIA_URL_TTL_SEC = 60 * 60 * 6;

function hmac(payload: string): string {
  return createHmac('sha256', env.JWT_ACCESS_SECRET).update(payload).digest('hex');
}

/** Build a content URL with exp + sig so <img>/<video> can load without Bearer headers. */
export function buildSignedMediaContentUrl(assetId: string): string {
  const exp = Math.floor(Date.now() / 1000) + MEDIA_URL_TTL_SEC;
  const sig = hmac(`${assetId}.${exp}`);
  return `/api/v1/media/assets/${assetId}/content?exp=${exp}&sig=${sig}`;
}

/**
 * Verify media content signature.
 * Development allows unsigned URLs for local tooling; production always requires a valid sig.
 */
export function verifyMediaContentAccess(
  assetId: string,
  exp: string | undefined,
  sig: string | undefined,
): boolean {
  if (!exp || !sig) {
    return env.NODE_ENV !== 'production';
  }
  const expNum = Number(exp);
  if (!Number.isFinite(expNum) || expNum < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expected = hmac(`${assetId}.${expNum}`);
  try {
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(sig, 'utf8');
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
