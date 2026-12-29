import crypto from 'crypto';

/**
 * Generates a short, luxury booking confirmation code in the format "ZR-7492"
 * (2-letter prefix + hyphen + cryptographically random numeric code).
 */
export function generateBookingCode(prefix = 'ZR', digitCount = 4): string {
  const cleanPrefix = prefix.replace(/[^A-Z]/gi, '').toUpperCase().slice(0, 2) || 'ZR';
  const safeDigits = Math.max(4, digitCount);

  let digits = String(crypto.randomInt(1, 10)); // First digit 1-9 for clean readability
  for (let i = 1; i < safeDigits; i++) {
    digits += String(crypto.randomInt(0, 10));
  }

  return `${cleanPrefix}-${digits}`;
}
