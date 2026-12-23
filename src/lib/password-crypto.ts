import crypto from "node:crypto";

const SCRYPT_KEY_LENGTH = 64;

export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plain, salt, SCRYPT_KEY_LENGTH).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(plain: string, storedHash?: string | null): boolean {
  if (!plain || !storedHash || !storedHash.includes(":")) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;

  try {
    const keyBuf = Buffer.from(keyHex, "hex");
    const derivedBuf = crypto.scryptSync(plain, salt, SCRYPT_KEY_LENGTH);
    if (keyBuf.length !== derivedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

export function timingSafeSecretEqual(candidate: string, expected: string): boolean {
  if (!candidate || !expected) return false;
  const candidateDigest = crypto.createHash("sha256").update(candidate, "utf8").digest();
  const expectedDigest = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

export interface PasswordValidationResult {
  valid: boolean;
  error?: string;
}

export function validateStrongPassword(password: unknown): PasswordValidationResult {
  if (typeof password !== "string") {
    return { valid: false, error: "Password is required." };
  }
  if (password.length < 8) {
    return { valid: false, error: "Password must be at least 8 characters long." };
  }
  if (password.length > 128) {
    return { valid: false, error: "Password must be 128 characters or fewer." };
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    return {
      valid: false,
      error: "Password must include an uppercase letter, a lowercase letter, and a number.",
    };
  }
  return { valid: true };
}

export function validateEmailAddress(email: unknown): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  if (typeof email !== "string") {
    return { valid: false, normalized: "", error: "Email address is required." };
  }
  const normalized = email.trim().toLowerCase();
  if (!normalized || normalized.length > 120) {
    return { valid: false, normalized: "", error: "Please enter a valid email address." };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(normalized)) {
    return { valid: false, normalized: "", error: "Please enter a valid email address." };
  }
  return { valid: true, normalized };
}
