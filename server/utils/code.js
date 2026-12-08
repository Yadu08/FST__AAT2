import { randomInt } from "node:crypto";

/**
 * Short-code generation.
 *
 * The draft used Math.random().toString(36) with no uniqueness check, so codes
 * collided and silently overwrote links. This version uses a CSPRNG over an
 * unambiguous alphabet and retries against a unique index in the database.
 */

// Base58-style: no 0/O/I/l so codes survive being read aloud or handwritten.
const ALPHABET = "23456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
export const DEFAULT_LENGTH = 7;

/** Paths the API itself serves; they can never be used as a short code. */
export const RESERVED = new Set([
  "api", "admin", "login", "logout", "signup", "register", "health",
  "stats", "links", "dashboard", "assets", "static", "favicon.ico", "robots.txt",
]);

export function generateCode(length = DEFAULT_LENGTH) {
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

const ALIAS_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;

/** Validate a user-chosen alias. Returns the alias or throws. */
export function validateAlias(alias) {
  const value = String(alias).trim();
  if (!ALIAS_PATTERN.test(value)) {
    const err = new Error("Alias must be 3-32 letters, numbers, hyphen or underscore");
    err.status = 400;
    throw err;
  }
  if (RESERVED.has(value.toLowerCase())) {
    const err = new Error(`"${value}" is reserved`);
    err.status = 409;
    throw err;
  }
  return value;
}

/**
 * Generate a code that is not already taken.
 * Widens the code by one character after repeated collisions so the generator
 * degrades gracefully as the table fills.
 */
export async function generateUniqueCode(Model, { length = DEFAULT_LENGTH, attempts = 6 } = {}) {
  let size = length;
  for (let i = 0; i < attempts; i++) {
    const code = generateCode(size);
    if (RESERVED.has(code.toLowerCase())) continue;
    const clash = await Model.exists({ code });
    if (!clash) return code;
    if (i >= 2) size += 1;
  }
  const err = new Error("Could not allocate a short code, please retry");
  err.status = 503;
  throw err;
}
