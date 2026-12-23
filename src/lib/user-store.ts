import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  hashPassword,
  verifyPassword,
  validateEmailAddress,
  validateStrongPassword,
} from "./password-crypto";

export interface StoredAthleteUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: "athlete";
  createdAt: string;
  lastLoginAt?: string;
}

export type PublicAthleteUser = Omit<StoredAthleteUser, "passwordHash">;

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

function ensureDirExists() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readUsers(): StoredAthleteUser[] {
  try {
    ensureDirExists();
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, "[]", "utf8");
      return [];
    }
    const raw = fs.readFileSync(USERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAthleteUser[]) : [];
  } catch (err) {
    console.error("[user-store] Failed to read users file:", err);
    return [];
  }
}

function writeUsers(users: StoredAthleteUser[]): boolean {
  try {
    ensureDirExists();
    const tmpPath = `${USERS_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(users, null, 2), "utf8");
    fs.renameSync(tmpPath, USERS_FILE);
    return true;
  } catch (err) {
    console.error("[user-store] Failed to write users file:", err);
    return false;
  }
}

export function sanitizeUser(user: StoredAthleteUser): PublicAthleteUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: "athlete",
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

export function getUserByEmail(email: string): StoredAthleteUser | null {
  const norm = email.trim().toLowerCase();
  const users = readUsers();
  return users.find((u) => u.email.toLowerCase() === norm) || null;
}

export function registerAthleteUser(input: {
  name: unknown;
  email: unknown;
  password: unknown;
}): { success: boolean; user?: PublicAthleteUser; error?: string; status?: number } {
  const nameRaw = typeof input.name === "string" ? input.name.trim() : "";
  if (nameRaw.length < 2 || nameRaw.length > 60) {
    return {
      success: false,
      error: "Full name must be between 2 and 60 characters.",
      status: 400,
    };
  }

  const emailCheck = validateEmailAddress(input.email);
  if (!emailCheck.valid) {
    return {
      success: false,
      error: emailCheck.error,
      status: 400,
    };
  }

  const passwordCheck = validateStrongPassword(input.password);
  if (!passwordCheck.valid) {
    return {
      success: false,
      error: passwordCheck.error,
      status: 400,
    };
  }

  const users = readUsers();
  if (users.some((u) => u.email.toLowerCase() === emailCheck.normalized)) {
    return {
      success: false,
      error: "An account with this email already exists. Please log in instead.",
      status: 409,
    };
  }

  const newUser: StoredAthleteUser = {
    id: `usr_${crypto.randomBytes(12).toString("hex")}`,
    email: emailCheck.normalized,
    name: nameRaw,
    passwordHash: hashPassword(input.password as string),
    role: "athlete",
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  if (!writeUsers(users)) {
    return {
      success: false,
      error: "Unable to create account right now. Please try again.",
      status: 500,
    };
  }

  return {
    success: true,
    user: sanitizeUser(newUser),
    status: 201,
  };
}

export function verifyAthleteCredentials(
  email: string,
  password: string
): PublicAthleteUser | null {
  const norm = email.trim().toLowerCase();
  if (!norm || !password) return null;

  const users = readUsers();
  const idx = users.findIndex((u) => u.email.toLowerCase() === norm);
  if (idx === -1) return null;

  const user = users[idx];
  if (!verifyPassword(password, user.passwordHash)) {
    return null;
  }

  users[idx] = {
    ...user,
    lastLoginAt: new Date().toISOString(),
  };
  writeUsers(users);

  return sanitizeUser(users[idx]);
}
