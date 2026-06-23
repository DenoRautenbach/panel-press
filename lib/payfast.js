import crypto from 'crypto';

/**
 * Generate a PayFast signature.
 * 
 * PayFast requires the data payload to be alphabetically sorted by key (excluding 'signature'),
 * concatenated into a URL-encoded string, and then optionally appended with the passphrase.
 * The resulting string is then hashed using MD5.
 * 
 * @param {Object} data - The payload to be sent to PayFast
 * @param {string} passphrase - Your PayFast merchant passphrase (can be empty string if not set)
 * @returns {string} The MD5 signature
 */
export function generatePayFastSignature(data, passphrase = '') {
  // 1. Remove signature if it exists
  const payload = { ...data };
  if (payload.signature !== undefined) {
    delete payload.signature;
  }

  // 2. Sort keys alphabetically
  const sortedKeys = Object.keys(payload).sort();

  // 3. Construct URL-encoded string
  let pfParamString = '';
  for (const key of sortedKeys) {
    // PayFast expects empty strings to be excluded, but realistically we only add defined values.
    if (payload[key] !== undefined && payload[key] !== null && payload[key] !== '') {
      pfParamString += `${key}=${encodeURIComponent(payload[key].toString().trim()).replace(/%20/g, '+')}&`;
    }
  }

  // Remove trailing '&'
  pfParamString = pfParamString.slice(0, -1);

  // 4. Append passphrase if provided
  if (passphrase) {
    pfParamString += `&passphrase=${encodeURIComponent(passphrase.trim()).replace(/%20/g, '+')}`;
  }

  // 5. Generate MD5 hash
  return crypto.createHash('md5').update(pfParamString).digest('hex');
}
