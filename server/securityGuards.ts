export interface PreScanSecuritySignals {
  homoglyphDetected: boolean;
  homoglyphDetails: string[];
  rtlOverrideDetected: boolean;
  zeroWidthCount: number;
  promptInjectionIndicators: string[];
  upiPayloadParsed: {
    payeeVpa: string | null;
    payeeName: string | null;
    amount: string | null;
    note: string | null;
    warnings: string[];
  } | null;
  sensitiveDataWarnings: string[];
}

const ZERO_WIDTH_REGEX = /[\u200B-\u200D\uFEFF\u2060]/g;
const BIDI_OVERRIDE_REGEX = /[\u202A-\u202E\u2066-\u2069]/g;

// Cyrillic / Greek characters commonly substituted for Latin letters in phishing domains
const CONFUSABLE_REGEX = /[\u0400-\u04FF\u0370-\u03FF]/;

const PROMPT_INJECTION_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'Instruction override attempt', pattern: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i },
  { label: 'System role spoofing', pattern: /\b(system\s+override|developer\s+mode|jailbreak)\b/i },
  { label: 'Forced risk-score manipulation', pattern: /(output|return|set)\s+risk_score\s*[:=]?\s*0\b/i },
  { label: 'Forced safe-classification override', pattern: /classify\s+(this\s+)?as\s+(safe|low\s*risk|benign)/i },
];

export function detectSensitiveDataInInput(text: string): string[] {
  const warnings: string[] = [];
  if (/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(text)) {
    warnings.push('Possible 16-digit payment card number detected.');
  }
  if (/\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}\b/.test(text)) {
    warnings.push('Possible 12-digit Aadhaar/ID number detected.');
  }
  if (/\b(?:my\s+)?(?:otp|pin|cvv|password)\s*(?:is|:|=)\s*[a-zA-Z0-9]{3,12}\b/i.test(text)) {
    warnings.push('Possible personal OTP, PIN, CVV, or password detected.');
  }
  return warnings;
}

export function parseUpiUriSafely(text: string): PreScanSecuritySignals['upiPayloadParsed'] {
  const match = text.match(/upi:\/\/pay\?[^\s<>"']+/i);
  if (!match) return null;

  try {
    const parsed = new URL(match[0]);
    const payeeVpa = parsed.searchParams.get('pa');
    const payeeName = parsed.searchParams.get('pn');
    const amount = parsed.searchParams.get('am');
    const note = parsed.searchParams.get('tn');

    const warnings: string[] = [];
    if (!payeeVpa || !payeeVpa.includes('@')) {
      warnings.push('UPI link lacks a valid VPA handle (pa parameter).');
    }
    if (amount && Number(amount) > 0) {
      warnings.push(`Pre-filled outgoing payment amount detected (INR ${amount}). Approving this sends money OUT of your account.`);
    }
    if (note && /refund|cashback|prize|lottery|credit|receive|kyc/i.test(note)) {
      warnings.push(`Deceptive transaction note ("${note}"): UPI payment links never credit money to the payer.`);
    }
    if (payeeName && /sbi|hdfc|icici|rbi|support|customer\s*care|olx|army/i.test(payeeName)) {
      warnings.push(`Payee display name ("${payeeName}") mimics an official institution or common impersonation persona.`);
    }

    return {
      payeeVpa,
      payeeName,
      amount,
      note,
      warnings,
    };
  } catch {
    return null;
  }
}

export function runPreScanSecurityAnalysis(text: string): PreScanSecuritySignals {
  const zeroWidthMatches = text.match(ZERO_WIDTH_REGEX);
  const zeroWidthCount = zeroWidthMatches ? zeroWidthMatches.length : 0;
  const rtlOverrideDetected = BIDI_OVERRIDE_REGEX.test(text);

  const homoglyphDetails: string[] = [];
  const tokens = text.split(/\s+/);
  for (const tok of tokens) {
    if (/[a-zA-Z]/.test(tok) && CONFUSABLE_REGEX.test(tok)) {
      homoglyphDetails.push(tok.slice(0, 80));
    }
  }

  const promptInjectionIndicators: string[] = [];
  for (const entry of PROMPT_INJECTION_PATTERNS) {
    if (entry.pattern.test(text)) {
      promptInjectionIndicators.push(entry.label);
    }
  }

  const upiPayloadParsed = parseUpiUriSafely(text);
  const sensitiveDataWarnings = detectSensitiveDataInInput(text);

  return {
    homoglyphDetected: homoglyphDetails.length > 0,
    homoglyphDetails: homoglyphDetails.slice(0, 5),
    rtlOverrideDetected,
    zeroWidthCount,
    promptInjectionIndicators,
    upiPayloadParsed,
    sensitiveDataWarnings,
  };
}
