import net from 'node:net';
import dns from 'node:dns/promises';
import type { UrlInspectionResult } from '../src/types/scamShield.ts';

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'rb.gy',
  'cutt.ly',
  'is.gd',
  'shorturl.at',
  'tiny.cc',
  'rebrand.ly',
  's.id',
]);

const PROTECTED_BRANDS: Array<{ brand: string; officialDomains: string[]; lookalikeTokens: string[] }> = [
  { brand: 'State Bank of India (SBI)', officialDomains: ['sbi.co.in', 'onlinesbi.sbi'], lookalikeTokens: ['sbi', 'onlinesbi', 'yono'] },
  { brand: 'HDFC Bank', officialDomains: ['hdfcbank.com'], lookalikeTokens: ['hdfc', 'hdfcbank'] },
  { brand: 'ICICI Bank', officialDomains: ['icicibank.com'], lookalikeTokens: ['icici', 'icicibank'] },
  { brand: 'Axis Bank', officialDomains: ['axisbank.com'], lookalikeTokens: ['axisbank', 'axis-kyc'] },
  { brand: 'NPCI / UPI', officialDomains: ['npci.org.in'], lookalikeTokens: ['npci', 'bhim', 'upi-verify', 'upipay'] },
  { brand: 'Paytm', officialDomains: ['paytm.com'], lookalikeTokens: ['paytm'] },
  { brand: 'PhonePe', officialDomains: ['phonepe.com'], lookalikeTokens: ['phonepe'] },
  { brand: 'Google Pay / Google', officialDomains: ['google.com', 'pay.google.com'], lookalikeTokens: ['google', 'g00gle', 'gpay'] },
  { brand: 'PayPal', officialDomains: ['paypal.com'], lookalikeTokens: ['paypal', 'paypa1'] },
  { brand: 'Amazon', officialDomains: ['amazon.com', 'amazon.in'], lookalikeTokens: ['amazon', 'amaz0n'] },
  { brand: 'Microsoft', officialDomains: ['microsoft.com', 'login.microsoftonline.com'], lookalikeTokens: ['microsoft', 'micr0soft', 'office365'] },
  { brand: 'India Post', officialDomains: ['indiapost.gov.in'], lookalikeTokens: ['indiapost', 'india-post'] },
  { brand: 'UIDAI / Aadhaar', officialDomains: ['uidai.gov.in'], lookalikeTokens: ['uidai', 'aadhaar', 'aadhar'] },
  { brand: 'Income Tax India', officialDomains: ['incometax.gov.in'], lookalikeTokens: ['incometax', 'itr-refund'] },
];

const SUSPICIOUS_TLDS = new Set([
  'xyz', 'top', 'click', 'link', 'loan', 'work', 'gq', 'tk', 'ml', 'cf', 'ga', 'buzz', 'club', 'icu', 'vip',
]);

const DANGEROUS_DOWNLOAD_EXTS = ['.apk', '.exe', '.scr', '.bat', '.ps1', '.msi', '.vbs', '.jar'];

export function isPrivateOrBlockedIp(ip: string): boolean {
  if (!net.isIP(ip)) return false;

  // IPv4 checks
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // link-local & cloud metadata 169.254.169.254
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  // IPv6 checks
  const norm = ip.toLowerCase();
  if (norm === '::1' || norm === '::') return true;
  if (norm.startsWith('fc') || norm.startsWith('fd')) return true; // Unique local
  if (norm.startsWith('fe80')) return true; // Link-local
  if (norm.startsWith('::ffff:')) {
    const mappedV4 = norm.replace('::ffff:', '');
    return isPrivateOrBlockedIp(mappedV4);
  }
  return false;
}

export async function isHostBlockedForSsrf(hostname: string): Promise<{ blocked: boolean; resolvedCount: number }> {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === 'metadata.google.internal'
  ) {
    return { blocked: true, resolvedCount: 0 };
  }

  if (net.isIP(lower)) {
    return { blocked: isPrivateOrBlockedIp(lower), resolvedCount: 1 };
  }

  try {
    const records = await dns.lookup(lower, { all: true });
    if (records.length === 0) return { blocked: false, resolvedCount: 0 };
    return {
      blocked: records.some((rec) => isPrivateOrBlockedIp(rec.address)),
      resolvedCount: records.length,
    };
  } catch {
    return { blocked: false, resolvedCount: 0 };
  }
}

export function extractUrlsFromText(text: string): string[] {
  const regex = /\b((?:https?:\/\/|www\.)[^\s<>"'`)\]]+)/gi;
  const matches = text.match(regex) ?? [];
  const unique = Array.from(new Set(matches.map((m) => m.replace(/[.,;!?]+$/, ''))));
  return unique.slice(0, 5);
}

export async function inspectUrlSafely(rawInput: string, performLiveProbe = true): Promise<UrlInspectionResult> {
  const trimmed = rawInput.trim();
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Invalid URL format. Provide a valid http:// or https:// web address.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported URL protocol (${parsed.protocol}). Only http and https are inspected.`);
  }

  const hostname = parsed.hostname.toLowerCase();
  const isHttps = parsed.protocol === 'https:';
  const isIpLiteral = net.isIP(hostname) !== 0;
  const isPunycode = hostname.includes('xn--');
  const labels = hostname.split('.').filter(Boolean);
  const tld = labels[labels.length - 1] ?? '';
  const isUrlShortener = URL_SHORTENERS.has(hostname);
  const suspiciousSubdomains = labels.length >= 4 || (hostname.match(/-/g)?.length ?? 0) >= 3;
  const homoglyphDetected = /[^\x00-\x7F]/.test(trimmed) || /[\u0400-\u04FF\u0370-\u03FF]/.test(rawInput);
  const lowerPath = parsed.pathname.toLowerCase();
  const suspiciousDownloadExt = DANGEROUS_DOWNLOAD_EXTS.find((ext) => lowerPath.endsWith(ext)) ?? null;

  const structuralWarnings: string[] = [];
  if (!isHttps) {
    structuralWarnings.push('Connection does not enforce HTTPS encryption.');
  }
  if (isIpLiteral) {
    structuralWarnings.push('URL targets a raw IP address instead of a registered domain name.');
  }
  if (isPunycode || homoglyphDetected) {
    structuralWarnings.push('Domain or URL contains Punycode (xn--) or non-ASCII lookalike characters (homoglyph risk).');
  }
  if (suspiciousDownloadExt) {
    structuralWarnings.push(`URL points directly to a potentially dangerous executable/installer (${suspiciousDownloadExt}).`);
  }
  if (isUrlShortener) {
    structuralWarnings.push('Uses a public URL shortener that masks the true destination.');
  }
  if (parsed.username || parsed.password || trimmed.includes('@')) {
    structuralWarnings.push('Contains embedded credential/user-info syntax (@), a common URL obfuscation trick.');
  }
  if (suspiciousSubdomains) {
    structuralWarnings.push('Excessive subdomains or hyphens detected, frequently seen in phishing infrastructure.');
  }
  if (SUSPICIOUS_TLDS.has(tld)) {
    structuralWarnings.push(`Top-level domain (.${tld}) is disproportionately abused in disposable phishing campaigns.`);
  }

  let lookalikeBrandMatch: string | null = null;
  for (const entry of PROTECTED_BRANDS) {
    const isOfficial = entry.officialDomains.some(
      (official) => hostname === official || hostname.endsWith(`.${official}`)
    );
    if (!isOfficial) {
      const matchedToken = entry.lookalikeTokens.find((token) => hostname.includes(token));
      if (matchedToken) {
        lookalikeBrandMatch = `${entry.brand} (matched "${matchedToken}" on non-official domain "${hostname}")`;
        structuralWarnings.push(`Potential brand impersonation: ${lookalikeBrandMatch}`);
        break;
      }
    }
  }

  const redirectChain: string[] = [parsed.toString()];
  let httpStatus: number | null = null;
  let reachabilityStatus: UrlInspectionResult['reachabilityStatus'] = 'NOT_RUN';
  let dnsResolvedCount = 0;

  if (performLiveProbe) {
    const ssrfCheck = await isHostBlockedForSsrf(hostname);
    dnsResolvedCount = ssrfCheck.resolvedCount;
    if (ssrfCheck.blocked) {
      reachabilityStatus = 'BLOCKED_SSRF';
      structuralWarnings.push('Server-side probe blocked: URL resolves to a loopback, private, or internal network address.');
    } else {
      let currentUrl = parsed.toString();
      for (let hop = 0; hop < 3; hop++) {
        try {
          const response = await fetch(currentUrl, {
            method: 'HEAD',
            redirect: 'manual',
            signal: AbortSignal.timeout(3500),
            headers: {
              'User-Agent': 'AIScamShield-SafeInspector/1.0',
            },
          });
          httpStatus = response.status;
          reachabilityStatus = 'REACHABLE';

          const location = response.headers.get('location');
          if (response.status >= 300 && response.status < 400 && location) {
            const nextParsed = new URL(location, currentUrl);
            if (nextParsed.protocol !== 'http:' && nextParsed.protocol !== 'https:') {
              structuralWarnings.push(`Redirect targeted unsafe protocol: ${nextParsed.protocol}`);
              break;
            }
            const nextSsrf = await isHostBlockedForSsrf(nextParsed.hostname);
            if (nextSsrf.blocked) {
              reachabilityStatus = 'BLOCKED_SSRF';
              structuralWarnings.push('Redirect chain attempted to reach an internal/private address and was blocked.');
              break;
            }
            redirectChain.push(nextParsed.toString());
            currentUrl = nextParsed.toString();
          } else {
            break;
          }
        } catch (err) {
          if (err instanceof Error && err.name === 'TimeoutError') {
            reachabilityStatus = 'TIMEOUT';
          } else {
            reachabilityStatus = 'UNREACHABLE';
          }
          break;
        }
      }
    }
  }

  // Optional Google Safe Browsing API v4 integration
  let safeBrowsingStatus: UrlInspectionResult['safeBrowsingStatus'] = 'UNAVAILABLE_NOT_CONFIGURED';
  let safeBrowsingNote =
    'Google Safe Browsing lookup is not configured (optional GOOGLE_SAFE_BROWSING_API_KEY not set). Result reflects structural, redirect, and AI analysis only.';

  const sbKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  if (sbKey && reachabilityStatus !== 'BLOCKED_SSRF') {
    try {
      const sbResp = await fetch(
        `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(sbKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(3500),
          body: JSON.stringify({
            client: { clientId: 'ai-scam-shield', clientVersion: '1.0.0' },
            threatInfo: {
              threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
              platformTypes: ['ANY_PLATFORM'],
              threatEntryTypes: ['URL'],
              threatEntries: [{ url: parsed.toString() }],
            },
          }),
        }
      );
      if (sbResp.ok) {
        const sbData = (await sbResp.json()) as { matches?: Array<{ threatType?: string }> };
        if (sbData.matches && sbData.matches.length > 0) {
          safeBrowsingStatus = 'FLAGGED';
          const types = sbData.matches.map((m) => m.threatType).filter(Boolean).join(', ');
          safeBrowsingNote = `Google Safe Browsing flagged this URL (${types}).`;
          structuralWarnings.push(safeBrowsingNote);
        } else {
          safeBrowsingStatus = 'CLEAN';
          safeBrowsingNote = 'No match found in Google Safe Browsing v4 at check time (not a guarantee of safety).';
        }
      } else {
        safeBrowsingStatus = 'ERROR';
        safeBrowsingNote = `Google Safe Browsing check returned HTTP ${sbResp.status}.`;
      }
    } catch {
      safeBrowsingStatus = 'ERROR';
      safeBrowsingNote = 'Google Safe Browsing check timed out or failed.';
    }
  }

  return {
    normalizedUrl: parsed.toString(),
    hostname,
    protocol: parsed.protocol,
    isHttps,
    isIpLiteral,
    isPunycode,
    isUrlShortener,
    suspiciousSubdomains,
    homoglyphDetected,
    suspiciousDownloadExt,
    dnsResolvedCount,
    lookalikeBrandMatch,
    structuralWarnings,
    redirectChain,
    httpStatus,
    reachabilityStatus,
    safeBrowsingStatus,
    safeBrowsingNote,
  };
}
