/**
 * URL safety and normalisation.
 *
 * The draft version checked `url.includes(".")`, which accepted
 * `javascript:` payloads and rejected dot-free intranet hosts. This version
 * parses the URL with the WHATWG parser and allows only http/https.
 */

const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);
export const MAX_URL_LENGTH = 2048;

export class UrlError extends Error {
  constructor(message) {
    super(message);
    this.status = 400;
  }
}

/**
 * Parse, validate and normalise a destination URL.
 * Returns the canonical string to store.
 * @throws {UrlError} when the URL cannot be safely redirected to.
 */
export function normalizeUrl(raw) {
  if (typeof raw !== "string" || raw.trim() === "") {
    throw new UrlError("Enter a destination URL");
  }
  const input = raw.trim();
  if (input.length > MAX_URL_LENGTH) {
    throw new UrlError(`URL must be ${MAX_URL_LENGTH} characters or fewer`);
  }

  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    // Bare hosts such as "example.com/path" are a common paste; retry as https.
    try {
      parsed = new URL(`https://${input}`);
    } catch {
      throw new UrlError("That is not a valid URL");
    }
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    throw new UrlError("Only http and https links can be shortened");
  }
  if (parsed.username || parsed.password) {
    throw new UrlError("Remove the username and password from the URL");
  }
  if (!parsed.hostname) {
    throw new UrlError("That URL has no host");
  }

  // Canonicalise so the same destination is not stored several ways.
  parsed.hostname = parsed.hostname.toLowerCase();
  parsed.hash = "";
  if ((parsed.protocol === "http:" && parsed.port === "80") ||
      (parsed.protocol === "https:" && parsed.port === "443")) {
    parsed.port = "";
  }
  return parsed.toString();
}

/** Short, safe label for a destination, used in the UI. */
export function hostLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
