export function detectClientSensitiveInput(text: string): string[] {
  const alerts: string[] = [];
  if (/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(text)) {
    alerts.push('16-digit card number');
  }
  if (/\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}\b/.test(text)) {
    alerts.push('12-digit ID/Aadhaar number');
  }
  if (/\b(?:my\s+)?(?:otp|pin|cvv|password)\s*(?:is|:|=)\s*[a-zA-Z0-9]{3,12}\b/i.test(text)) {
    alerts.push('OTP/PIN/password value');
  }
  return alerts;
}

export function redactClientSensitiveInput(text: string): string {
  return text
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[CARD_REDACTED]')
    .replace(/\b[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[ID_REDACTED]')
    .replace(
      /\b((?:my\s+)?(?:otp|pin|cvv|password)\s*(?:is|:|=)\s*)[a-zA-Z0-9]{3,12}\b/gi,
      '$1[REDACTED]'
    );
}
