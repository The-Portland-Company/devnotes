/** Replaces the value of a query parameter that looks like a secret. */
const REDACTED = 'REDACTED';

/** Names that are secret as a whole word: `key`, `api_key` and `apiKey`, not `keyword`. */
const SECRET_WORDS = new Set([
  'auth', 'authorization', 'bearer', 'code', 'cred', 'creds', 'hash', 'hmac', 'key', 'keys', 'nonce',
  'otp', 'pass', 'passcode', 'passphrase', 'pin', 'pwd', 'sid', 'sig', 'ticket',
]);
/** Names that are secret wherever they appear: `accesstoken`, `PHPSESSID`. */
const SECRET_PARTS =
  /token|passw|secret|session|sessid|signature|credential|apikey|accesskey|jwt|saml|authcode/i;
const JSON_WEB_TOKEN = /\beyJ[\w-]{5,}\.[\w-]+/;

function isSecretName(name: string): boolean {
  if (SECRET_PARTS.test(name.replace(/[-_.\s]/g, ''))) return true;
  return name
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .split(/[^A-Za-z]+/)
    .some((word) => SECRET_WORDS.has(word.toLowerCase()));
}

function decode(text: string): string {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '));
  } catch {
    return text;
  }
}

/** True when text (such as a hash, or a link inside a parameter) carries a secret. */
export function containsUrlSecret(text: string): boolean {
  // Links can be nested, and each level is encoded once more.
  for (let value = text, level = 0; level < 4; level += 1) {
    if (JSON_WEB_TOKEN.test(value)) return true;
    for (const [, name] of value.matchAll(/(?:^|[?&#;/])([^?&#;/=]+)=[^?&#;]/g)) {
      if (isSecretName(name)) return true;
    }
    const next = decode(value);
    if (next === value) return false;
    value = next;
  }
  return false;
}

/** The query string (without `?`) with secret values replaced. */
export function redactQuery(query: string): string {
  const params = new URLSearchParams();
  new URLSearchParams(query).forEach((value, name) => {
    const secret = value !== '' && (isSecretName(name) || containsUrlSecret(value));
    params.append(name, secret ? REDACTED : value);
  });
  return params.toString();
}
