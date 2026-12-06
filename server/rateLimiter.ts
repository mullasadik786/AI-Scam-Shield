import type { Request, Response, NextFunction } from 'express';

interface Bucket {
  timestamps: number[];
  blockedUntil?: number;
}

const buckets = new Map<string, Bucket>();

const WINDOW_MS = 60_000;
const ROUTE_LIMITS: Record<string, number> = {
  '/analyze': 20,
  '/assistant': 25,
  '/qa/run': 8,
  '/url/inspect': 25,
  default: 45,
};

function getClientKey(req: Request): string {
  const ip =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'unknown';
  return `${ip}:${req.path}`;
}

export function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
  const key = getClientKey(req);
  const limit = ROUTE_LIMITS[req.path] ?? ROUTE_LIMITS.default;
  const now = Date.now();
  const bucket = buckets.get(key) ?? { timestamps: [] };

  if (bucket.blockedUntil && now < bucket.blockedUntil) {
    const retryAfterSec = Math.max(1, Math.ceil((bucket.blockedUntil - now) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.setHeader('X-RateLimit-Limit', String(limit));
    res.setHeader('X-RateLimit-Remaining', '0');
    res.status(429).json({
      error: 'Temporary abuse cooldown active due to rapid burst requests. Please retry shortly.',
      retryAfterSec,
    });
    return;
  }

  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < WINDOW_MS);

  if (bucket.timestamps.length >= limit) {
    // Apply 30s burst cooldown if hammering significantly beyond limit
    if (bucket.timestamps.length >= limit + 5) {
      bucket.blockedUntil = now + 30_000;
    }
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.setHeader('X-RateLimit-Limit', String(limit));
    res.setHeader('X-RateLimit-Remaining', '0');
    res.status(429).json({
      error: 'Rate limit exceeded. Please wait before submitting another security request.',
      retryAfterSec,
    });
    return;
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);

  res.setHeader('X-RateLimit-Limit', String(limit));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit - bucket.timestamps.length)));

  if (buckets.size > 3000) {
    for (const [bKey, b] of buckets.entries()) {
      const fresh = b.timestamps.filter((ts) => now - ts < WINDOW_MS);
      if (fresh.length === 0 && (!b.blockedUntil || now >= b.blockedUntil)) {
        buckets.delete(bKey);
      } else {
        b.timestamps = fresh;
      }
    }
  }

  next();
}

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  // Strict CSP compatible with Vite/React, Google Fonts, and Firebase Auth
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://www.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com wss://*.firebaseio.com",
      "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com",
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; ')
  );

  if (req.path.startsWith('/api')) {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
  }
  next();
}

export function originCsrfGuard(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }

  // Reject explicit browser cross-site fetch metadata on state-changing API calls
  const fetchSite = req.headers['sec-fetch-site'];
  if (typeof fetchSite === 'string' && fetchSite === 'cross-site') {
    res.status(403).json({ error: 'Cross-site API requests are blocked by security policy.' });
    return;
  }

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        res.status(403).json({ error: 'Origin mismatch rejected by CSRF protection.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid Origin header.' });
      return;
    }
  }

  next();
}

export function sanitizeUntrustedText(raw: unknown, maxLength = 8000): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\u0000/g, '')
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function redactSensitiveTokens(text: string): string {
  return text
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[REDACTED_CARD]')
    .replace(/\b\d{12}\b/g, '[REDACTED_ID]')
    .replace(/(otp|pin|cvv|password)\s*[:=\-]?\s*[a-zA-Z0-9]{3,12}/gi, '$1: [REDACTED]')
    .slice(0, 290);
}
