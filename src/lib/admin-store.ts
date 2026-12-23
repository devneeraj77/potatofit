import fs from "fs";
import path from "path";
import {
  hashPassword,
  verifyPassword,
  validateStrongPassword,
  validateEmailAddress,
} from "./password-crypto";
import {
  isNeonConfigured,
  initNeonSchema,
  fetchNeonAdmins,
  fetchNeonAdminByEmail,
  insertNeonAdmin,
  updateNeonAdmin,
  recordNeonAdminLogin,
  deleteNeonAdmin,
  type NeonAdmin,
} from "./neon";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "super_admin" | "admin" | "editor";
  status: "active" | "suspended";
  createdAt: string;
  lastLogin?: string;
  notes?: string;
  passwordHash?: string;
}

export type PublicAdminUser = Omit<AdminUser, "passwordHash">;

const DATA_DIR = path.join(process.cwd(), "data");
const ADMINS_FILE = path.join(DATA_DIR, "admins.json");

// No hardcoded plaintext passwords are stored in source control.
// Admins are stored in Neon PostgreSQL (when DATABASE_URL is configured) using salted
// scrypt `password_hash`, with automatic fallback to data/admins.json for offline local dev.
export const DEFAULT_ADMINS: AdminUser[] = [
  {
    id: "admin-neeraj",
    email: "dev.neerajrekwar@gmail.com",
    name: "Neeraj Rekwar",
    role: "super_admin",
    status: "active",
    createdAt: "2026-01-01T00:00:00.000Z",
    notes: "Primary Owner & Super Admin",
  },
  {
    id: "admin-neeraj-817",
    email: "neerajrekwar817@gmail.com",
    name: "Neeraj Rekwar",
    role: "super_admin",
    status: "active",
    createdAt: "2026-01-01T00:00:00.000Z",
    notes: "Super Admin",
  },
  {
    id: "admin-system",
    email: "admin@uchitatvam.com",
    name: "Uchitatvam Operations",
    role: "super_admin",
    status: "active",
    createdAt: "2026-01-01T00:00:00.000Z",
    notes: "Core Platform Service Admin",
  },
];

function ensureDirExists() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function mapNeonRow(row: NeonAdmin): AdminUser {
  const role: AdminUser["role"] =
    row.role === "super_admin" || row.role === "admin" || row.role === "editor"
      ? row.role
      : "admin";
  const status: AdminUser["status"] =
    row.status === "active" || row.status === "suspended" ? row.status : "active";
  return {
    id: row.id,
    email: row.email.trim().toLowerCase(),
    name: row.name,
    role,
    status,
    createdAt: row.created_at
      ? new Date(row.created_at).toISOString()
      : "2026-01-01T00:00:00.000Z",
    lastLogin: row.last_login ? new Date(row.last_login).toISOString() : undefined,
    notes: row.notes || undefined,
    passwordHash: row.password_hash || undefined,
  };
}

export function sanitizeAdmin(admin: AdminUser): PublicAdminUser {
  return {
    id: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
    status: admin.status,
    createdAt: admin.createdAt,
    lastLogin: admin.lastLogin,
    notes: admin.notes,
  };
}

export function getAdmins(): AdminUser[] {
  try {
    ensureDirExists();
    if (!fs.existsSync(ADMINS_FILE)) {
      fs.writeFileSync(ADMINS_FILE, JSON.stringify(DEFAULT_ADMINS, null, 2), "utf8");
      return DEFAULT_ADMINS;
    }
    const raw = fs.readFileSync(ADMINS_FILE, "utf8");
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) {
      return DEFAULT_ADMINS;
    }

    let scrubbed = false;
    const cleaned: AdminUser[] = data.map((entry: AdminUser & { password?: string }) => {
      if ("password" in entry) {
        scrubbed = true;
        const { password: _removed, ...rest } = entry;
        void _removed;
        return rest;
      }
      return entry;
    });

    if (scrubbed) {
      saveAdmins(cleaned);
    }

    return cleaned;
  } catch (err) {
    console.error("[admin-store] Error reading admins file:", err);
    return DEFAULT_ADMINS;
  }
}

export async function getAdminsAsync(options?: {
  includeHash?: boolean;
}): Promise<{ admins: AdminUser[]; source: "neon" | "local" }> {
  if (isNeonConfigured()) {
    const neonRows = await fetchNeonAdmins({ includeHash: options?.includeHash });
    if (neonRows !== null) {
      const mapped = neonRows.map(mapNeonRow);
      // Mirror metadata locally when hashes aren't fetched? Keep local mirror updated only if hash included.
      if (options?.includeHash) {
        saveAdmins(mapped);
      }
      return { admins: mapped, source: "neon" };
    }
  }
  return { admins: getAdmins(), source: "local" };
}

export function saveAdmins(admins: AdminUser[]): boolean {
  try {
    ensureDirExists();
    const tmpPath = `${ADMINS_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(admins, null, 2), "utf8");
    fs.renameSync(tmpPath, ADMINS_FILE);
    return true;
  } catch (err) {
    console.error("[admin-store] Error saving admins file:", err);
    return false;
  }
}

export function getAdminByEmail(email: string): AdminUser | null {
  if (!email) return null;
  const admins = getAdmins();
  return admins.find((a) => a.email.toLowerCase() === email.trim().toLowerCase()) || null;
}

export async function getAdminByEmailAsync(email: string): Promise<AdminUser | null> {
  if (!email) return null;
  if (isNeonConfigured()) {
    const row = await fetchNeonAdminByEmail(email);
    if (row) {
      return mapNeonRow(row);
    }
  }
  return getAdminByEmail(email);
}

export function isAdmin(email?: string | null): boolean {
  if (!email) return false;
  const admin = getAdminByEmail(email);
  return Boolean(admin && admin.status === "active");
}

export function isSuperAdmin(email?: string | null): boolean {
  if (!email) return false;
  const admin = getAdminByEmail(email);
  return Boolean(admin && admin.status === "active" && admin.role === "super_admin");
}

export function isEnvAdminPasscodeConfigured(): boolean {
  return false;
}

/**
 * First-run bootstrap is open only when no admin has a passwordHash configured yet
 * in Neon PostgreSQL or data/admins.json. Locks immediately once any hash exists.
 */
export function isAdminBootstrapOpen(): boolean {
  const admins = getAdmins();
  return !admins.some((a) => Boolean(a.passwordHash));
}

export async function isAdminBootstrapOpenAsync(): Promise<boolean> {
  const { admins } = await getAdminsAsync({ includeHash: true });
  return !admins.some((a) => Boolean(a.passwordHash));
}

export function claimInitialAdminPassword(input: {
  email: unknown;
  password: unknown;
}): { success: boolean; admin?: PublicAdminUser; error?: string; status?: number } {
  if (!isAdminBootstrapOpen()) {
    return {
      success: false,
      error: "Admin setup is already locked.",
      status: 403,
    };
  }

  const emailCheck = validateEmailAddress(input.email);
  if (!emailCheck.valid) {
    return { success: false, error: emailCheck.error, status: 400 };
  }

  const passCheck = validateStrongPassword(input.password);
  if (!passCheck.valid) {
    return { success: false, error: passCheck.error, status: 400 };
  }

  const admins = getAdmins();
  const idx = admins.findIndex((a) => a.email.toLowerCase() === emailCheck.normalized);
  if (idx === -1 || admins[idx].status !== "active") {
    return {
      success: false,
      error: "This email is not authorized for initial admin setup.",
      status: 403,
    };
  }

  const passwordHash = hashPassword(input.password as string);
  admins[idx] = {
    ...admins[idx],
    passwordHash,
  };

  if (!saveAdmins(admins)) {
    return {
      success: false,
      error: "Failed to save admin credentials.",
      status: 500,
    };
  }

  return {
    success: true,
    admin: sanitizeAdmin(admins[idx]),
    status: 200,
  };
}

export async function claimInitialAdminPasswordAsync(input: {
  email: unknown;
  password: unknown;
}): Promise<{ success: boolean; admin?: PublicAdminUser; neonSynced?: boolean; error?: string; status?: number }> {
  const open = await isAdminBootstrapOpenAsync();
  if (!open) {
    return {
      success: false,
      error: "Admin setup is already locked.",
      status: 403,
    };
  }

  const emailCheck = validateEmailAddress(input.email);
  if (!emailCheck.valid) {
    return { success: false, error: emailCheck.error, status: 400 };
  }

  const passCheck = validateStrongPassword(input.password);
  if (!passCheck.valid) {
    return { success: false, error: passCheck.error, status: 400 };
  }

  const target = await getAdminByEmailAsync(emailCheck.normalized);
  if (!target || target.status !== "active") {
    return {
      success: false,
      error: "This email is not authorized for initial admin setup.",
      status: 403,
    };
  }

  const passwordHash = hashPassword(input.password as string);

  let neonSynced = false;
  if (isNeonConfigured()) {
    neonSynced = await updateNeonAdmin(target.email, { password_hash: passwordHash });
    if (!neonSynced) {
      neonSynced = await insertNeonAdmin({
        id: target.id,
        email: target.email,
        name: target.name,
        role: target.role,
        status: target.status,
        notes: target.notes,
        password_hash: passwordHash,
      });
    }
  }

  // Keep local mirror updated as well
  const admins = getAdmins();
  const idx = admins.findIndex((a) => a.email.toLowerCase() === target.email);
  if (idx >= 0) {
    admins[idx] = { ...admins[idx], passwordHash };
  } else {
    admins.push({ ...target, passwordHash });
  }
  saveAdmins(admins);

  return {
    success: true,
    admin: sanitizeAdmin({ ...target, passwordHash }),
    neonSynced,
    status: 200,
  };
}

/**
 * Verify an admin password directly against the salted scrypt passwordHash
 * stored in Neon PostgreSQL or data/admins.json (no ADMIN_PASSCODE env var required).
 */
export function verifyAdminPassword(admin: AdminUser, password: string): boolean {
  if (!admin || admin.status !== "active" || !password || !admin.passwordHash) {
    return false;
  }

  return verifyPassword(password, admin.passwordHash);
}

export function recordAdminLogin(email: string): void {
  const admins = getAdmins();
  const idx = admins.findIndex((a) => a.email.toLowerCase() === email.trim().toLowerCase());
  if (idx >= 0) {
    admins[idx] = { ...admins[idx], lastLogin: new Date().toISOString() };
    saveAdmins(admins);
  }
  if (isNeonConfigured()) {
    recordNeonAdminLogin(email).catch((err) =>
      console.warn("[admin-store] Neon last_login error:", err instanceof Error ? err.message : "Unknown")
    );
  }
}

export function createAdmin(input: {
  email: string;
  name: string;
  role?: "super_admin" | "admin" | "editor";
  notes?: string;
  password?: string;
}): { success: boolean; admin?: PublicAdminUser; passwordHash?: string; error?: string } {
  const emailCheck = validateEmailAddress(input.email);
  if (!emailCheck.valid) {
    return { success: false, error: emailCheck.error || "Valid email is required" };
  }

  const admins = getAdmins();
  if (admins.some((a) => a.email.toLowerCase() === emailCheck.normalized)) {
    return { success: false, error: `Admin with email ${emailCheck.normalized} already exists` };
  }

  let passwordHash: string | undefined;
  if (input.password && input.password.trim().length > 0) {
    const passCheck = validateStrongPassword(input.password);
    if (!passCheck.valid) {
      return { success: false, error: passCheck.error };
    }
    passwordHash = hashPassword(input.password);
  }

  const allowedRoles: AdminUser["role"][] = ["super_admin", "admin", "editor"];
  const role: AdminUser["role"] =
    input.role && allowedRoles.includes(input.role) ? input.role : "admin";

  const newAdmin: AdminUser = {
    id: "admin-" + Date.now().toString(36) + "-" + Math.random().toString(36).substring(2, 6),
    email: emailCheck.normalized,
    name: input.name?.trim().slice(0, 60) || emailCheck.normalized.split("@")[0],
    role,
    status: "active",
    passwordHash,
    createdAt: new Date().toISOString(),
    notes: input.notes?.trim().slice(0, 200) || "Created via Admin Management",
  };

  admins.push(newAdmin);
  saveAdmins(admins);

  return { success: true, admin: sanitizeAdmin(newAdmin), passwordHash };
}

export async function createAdminAsync(input: {
  email: string;
  name: string;
  role?: "super_admin" | "admin" | "editor";
  notes?: string;
  password?: string;
}): Promise<{ success: boolean; admin?: PublicAdminUser; neonSynced?: boolean; error?: string }> {
  const emailCheck = validateEmailAddress(input.email);
  if (!emailCheck.valid) {
    return { success: false, error: emailCheck.error || "Valid email is required" };
  }

  if (isNeonConfigured()) {
    const existingNeon = await fetchNeonAdminByEmail(emailCheck.normalized);
    if (existingNeon) {
      return { success: false, error: `Admin with email ${emailCheck.normalized} already exists in Neon` };
    }
  }

  const res = createAdmin(input);
  if (!res.success || !res.admin) {
    return res;
  }

  let neonSynced = false;
  if (isNeonConfigured()) {
    neonSynced = await insertNeonAdmin({
      id: res.admin.id,
      email: res.admin.email,
      name: res.admin.name,
      role: res.admin.role,
      status: res.admin.status,
      notes: res.admin.notes,
      password_hash: res.passwordHash || null,
    });
  }

  return { success: true, admin: res.admin, neonSynced };
}

export function updateAdmin(
  email: string,
  updates: Partial<Omit<AdminUser, "id" | "email" | "createdAt">> & { password?: string }
): { success: boolean; admin?: PublicAdminUser; passwordHash?: string; error?: string } {
  const admins = getAdmins();
  const index = admins.findIndex((a) => a.email.toLowerCase() === email.trim().toLowerCase());

  if (index === -1) {
    return { success: false, error: `Admin with email ${email} not found` };
  }

  const nextPasswordHash = (() => {
    if (typeof updates.password === "string" && updates.password.trim().length > 0) {
      const check = validateStrongPassword(updates.password);
      if (!check.valid) return null;
      return hashPassword(updates.password);
    }
    return admins[index].passwordHash;
  })();

  if (nextPasswordHash === null) {
    return {
      success: false,
      error: "Password must be at least 8 characters with upper, lower, and a number.",
    };
  }

  const allowedRoles: AdminUser["role"][] = ["super_admin", "admin", "editor"];
  const allowedStatuses: AdminUser["status"][] = ["active", "suspended"];

  const updated: AdminUser = {
    ...admins[index],
    name: typeof updates.name === "string" ? updates.name.trim().slice(0, 60) : admins[index].name,
    role:
      updates.role && allowedRoles.includes(updates.role) ? updates.role : admins[index].role,
    status:
      updates.status && allowedStatuses.includes(updates.status)
        ? updates.status
        : admins[index].status,
    notes:
      typeof updates.notes === "string" ? updates.notes.trim().slice(0, 200) : admins[index].notes,
    passwordHash: nextPasswordHash,
  };

  admins[index] = updated;
  saveAdmins(admins);

  return {
    success: true,
    admin: sanitizeAdmin(updated),
    passwordHash:
      typeof updates.password === "string" && updates.password.trim().length > 0
        ? nextPasswordHash
        : undefined,
  };
}

export async function updateAdminAsync(
  email: string,
  updates: Partial<Omit<AdminUser, "id" | "email" | "createdAt">> & { password?: string }
): Promise<{ success: boolean; admin?: PublicAdminUser; neonSynced?: boolean; error?: string }> {
  const normEmail = email.trim().toLowerCase();
  let newHash: string | undefined;

  if (typeof updates.password === "string" && updates.password.trim().length > 0) {
    const check = validateStrongPassword(updates.password);
    if (!check.valid) {
      return { success: false, error: check.error };
    }
    newHash = hashPassword(updates.password);
  }

  // Update local mirror if present
  const localRes = updateAdmin(normEmail, updates);
  let neonSynced = false;

  if (isNeonConfigured()) {
    const existingNeon = await fetchNeonAdminByEmail(normEmail);
    if (!existingNeon && !localRes.success) {
      return { success: false, error: `Admin with email ${email} not found` };
    }

    neonSynced = await updateNeonAdmin(normEmail, {
      name: updates.name?.trim().slice(0, 60),
      role: updates.role,
      status: updates.status,
      notes: updates.notes?.trim().slice(0, 200),
      password_hash: newHash,
    });

    const refreshed = await fetchNeonAdminByEmail(normEmail);
    if (refreshed) {
      const mapped = mapNeonRow(refreshed);
      const localAdmins = getAdmins();
      const idx = localAdmins.findIndex((a) => a.email.toLowerCase() === normEmail);
      if (idx >= 0) {
        localAdmins[idx] = mapped;
      } else {
        localAdmins.push(mapped);
      }
      saveAdmins(localAdmins);
      return { success: true, admin: sanitizeAdmin(mapped), neonSynced };
    }
  }

  if (!localRes.success) {
    return localRes;
  }

  return { success: true, admin: localRes.admin, neonSynced };
}

export function deleteAdmin(email: string): { success: boolean; error?: string } {
  const normEmail = email.trim().toLowerCase();
  if (
    normEmail === "dev.neerajrekwar@gmail.com" ||
    normEmail === "neerajrekwar817@gmail.com"
  ) {
    return { success: false, error: `Cannot delete the primary super admin ${email}` };
  }

  const admins = getAdmins();
  const filtered = admins.filter((a) => a.email.toLowerCase() !== normEmail);

  if (filtered.length === admins.length) {
    return { success: false, error: `Admin ${email} not found` };
  }

  saveAdmins(filtered);
  return { success: true };
}

export async function deleteAdminAsync(
  email: string
): Promise<{ success: boolean; neonSynced?: boolean; error?: string }> {
  const normEmail = email.trim().toLowerCase();
  if (
    normEmail === "dev.neerajrekwar@gmail.com" ||
    normEmail === "neerajrekwar817@gmail.com"
  ) {
    return { success: false, error: `Cannot delete the primary super admin ${email}` };
  }

  const localRes = deleteAdmin(normEmail);
  let neonSynced = false;

  if (isNeonConfigured()) {
    neonSynced = await deleteNeonAdmin(normEmail);
  }

  if (!localRes.success && !neonSynced) {
    return localRes;
  }

  return { success: true, neonSynced };
}

export function seedAdmins(options?: {
  password?: string;
  onlyUnset?: boolean;
}): {
  count: number;
  updatedPasswords: number;
  admins: PublicAdminUser[];
  error?: string;
} {
  ensureDirExists();
  const existing = getAdmins();
  const existingByEmail = new Map(existing.map((a, idx) => [a.email.toLowerCase(), idx]));

  let passwordHash: string | undefined;
  if (typeof options?.password === "string" && options.password.length > 0) {
    const check = validateStrongPassword(options.password);
    if (!check.valid) {
      return {
        count: 0,
        updatedPasswords: 0,
        admins: existing.map(sanitizeAdmin),
        error: check.error,
      };
    }
    passwordHash = hashPassword(options.password);
  }

  let added = 0;
  let updatedPasswords = 0;

  for (const def of DEFAULT_ADMINS) {
    const key = def.email.toLowerCase();
    const existingIdx = existingByEmail.get(key);
    if (existingIdx === undefined) {
      existing.push({
        ...def,
        passwordHash: passwordHash ?? undefined,
      });
      if (passwordHash) updatedPasswords++;
      added++;
    } else if (passwordHash) {
      if (!options?.onlyUnset || !existing[existingIdx].passwordHash) {
        existing[existingIdx] = {
          ...existing[existingIdx],
          passwordHash,
        };
        updatedPasswords++;
      }
    }
  }

  saveAdmins(existing);

  return { count: added, updatedPasswords, admins: existing.map(sanitizeAdmin) };
}

export async function seedAdminsAsync(options?: {
  password?: string;
  onlyUnset?: boolean;
}): Promise<{
  count: number;
  updatedPasswords: number;
  admins: PublicAdminUser[];
  neonSynced: boolean;
  error?: string;
}> {
  const res = seedAdmins(options);
  if (res.error) {
    return { ...res, neonSynced: false };
  }

  let neonSynced = false;
  if (isNeonConfigured()) {
    const initialized = await initNeonSchema();
    if (initialized) {
      const localAdmins = getAdmins();
      const defaultEmails = new Set(DEFAULT_ADMINS.map((d) => d.email.toLowerCase()));
      let okAll = true;
      for (const a of localAdmins) {
        if (!defaultEmails.has(a.email.toLowerCase()) && !a.passwordHash) continue;
        const ok = await insertNeonAdmin({
          id: a.id,
          email: a.email,
          name: a.name,
          role: a.role,
          status: a.status,
          notes: a.notes,
          password_hash: a.passwordHash || null,
        });
        if (!ok) okAll = false;
      }
      neonSynced = okAll;
    }
  }

  return { ...res, neonSynced };
}
