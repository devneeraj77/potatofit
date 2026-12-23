import { neon } from "@neondatabase/serverless";

export interface NeonAdmin {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  created_at?: string;
  last_login?: string | null;
  notes?: string;
  password_hash?: string | null;
}

let activeDatabaseUrlOverride: string | null = null;
let schemaInitializedForUrl: string | null = null;

export function setNeonDatabaseUrlOverride(url: string | null) {
  activeDatabaseUrlOverride = url && url.trim() ? url.trim() : null;
  schemaInitializedForUrl = null;
}

export function getResolvedNeonUrl(): string | null {
  const url = activeDatabaseUrlOverride || process.env.DATABASE_URL?.trim();
  return url || null;
}

export function isNeonConfigured(): boolean {
  return Boolean(getResolvedNeonUrl());
}

export function getNeonSql() {
  const url = getResolvedNeonUrl();
  if (!url) {
    return null;
  }
  return neon(url);
}

export async function initNeonSchema(): Promise<boolean> {
  const sql = getNeonSql();
  const currentUrl = getResolvedNeonUrl();
  if (!sql || !currentUrl) return false;

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS admins (
        id VARCHAR(100) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'admin',
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        last_login TIMESTAMPTZ,
        notes TEXT,
        password_hash TEXT
      );
    `;

    // Safe additive migrations for pre-existing tables
    await sql`ALTER TABLE admins ADD COLUMN IF NOT EXISTS password_hash TEXT;`;
    await sql`ALTER TABLE admins ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ;`;
    await sql`ALTER TABLE admins ADD COLUMN IF NOT EXISTS notes TEXT;`;

    await sql`
      CREATE TABLE IF NOT EXISTS blogs (
        id VARCHAR(100) PRIMARY KEY,
        title TEXT NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        excerpt TEXT,
        content TEXT,
        category_id VARCHAR(100),
        category_name VARCHAR(255),
        cover_image TEXT,
        read_time VARCHAR(50),
        tags TEXT[],
        status VARCHAR(50) DEFAULT 'draft',
        author JSONB,
        views INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        published_at TIMESTAMPTZ
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS categories (
        id VARCHAR(100) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        color VARCHAR(50) DEFAULT '#b44c3b',
        description TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `;

    schemaInitializedForUrl = currentUrl;
    return true;
  } catch (err) {
    console.warn("[Neon DB] Schema init caught:", err instanceof Error ? err.message : "Unknown error");
    return false;
  }
}

async function ensureNeonSchema(): Promise<boolean> {
  const currentUrl = getResolvedNeonUrl();
  if (!currentUrl) return false;
  if (schemaInitializedForUrl === currentUrl) return true;
  return initNeonSchema();
}

export async function fetchNeonAdmins(options?: {
  includeHash?: boolean;
}): Promise<NeonAdmin[] | null> {
  const sql = getNeonSql();
  if (!sql) return null;

  await ensureNeonSchema();

  try {
    const rows = options?.includeHash
      ? await sql`
          SELECT id, email, name, role, status, created_at, last_login, notes, password_hash
          FROM admins
          ORDER BY created_at ASC;
        `
      : await sql`
          SELECT id, email, name, role, status, created_at, last_login, notes
          FROM admins
          ORDER BY created_at ASC;
        `;
    return rows as NeonAdmin[];
  } catch (err) {
    console.warn("[Neon DB] fetchNeonAdmins caught:", err instanceof Error ? err.message : "Unknown error");
    return null;
  }
}

export async function fetchNeonAdminByEmail(email: string): Promise<NeonAdmin | null> {
  const sql = getNeonSql();
  if (!sql || !email.trim()) return null;

  await ensureNeonSchema();

  try {
    const rows = await sql`
      SELECT id, email, name, role, status, created_at, last_login, notes, password_hash
      FROM admins
      WHERE LOWER(email) = LOWER(${email.trim()})
      LIMIT 1;
    `;
    if (!rows.length) return null;
    return rows[0] as NeonAdmin;
  } catch (err) {
    console.warn("[Neon DB] fetchNeonAdminByEmail caught:", err instanceof Error ? err.message : "Unknown error");
    return null;
  }
}

export async function insertNeonAdmin(admin: NeonAdmin): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql) return false;

  const ready = await ensureNeonSchema();
  if (!ready) return false;

  try {
    await sql`
      INSERT INTO admins (id, email, name, role, status, notes, password_hash)
      VALUES (
        ${admin.id},
        ${admin.email.trim().toLowerCase()},
        ${admin.name},
        ${admin.role},
        ${admin.status},
        ${admin.notes || ""},
        ${admin.password_hash || null}
      )
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        role = EXCLUDED.role,
        status = EXCLUDED.status,
        notes = EXCLUDED.notes,
        password_hash = COALESCE(EXCLUDED.password_hash, admins.password_hash);
    `;
    return true;
  } catch (err) {
    console.warn("[Neon DB] insertNeonAdmin caught:", err instanceof Error ? err.message : "Unknown error");
    return false;
  }
}

export async function updateNeonAdmin(
  email: string,
  updates: {
    name?: string;
    role?: string;
    status?: string;
    notes?: string;
    password_hash?: string | null;
  }
): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql || !email.trim()) return false;

  const ready = await ensureNeonSchema();
  if (!ready) return false;

  try {
    await sql`
      UPDATE admins
      SET
        name = COALESCE(${updates.name ?? null}, name),
        role = COALESCE(${updates.role ?? null}, role),
        status = COALESCE(${updates.status ?? null}, status),
        notes = COALESCE(${updates.notes ?? null}, notes),
        password_hash = COALESCE(${updates.password_hash ?? null}, password_hash)
      WHERE LOWER(email) = LOWER(${email.trim()});
    `;
    return true;
  } catch (err) {
    console.warn("[Neon DB] updateNeonAdmin caught:", err instanceof Error ? err.message : "Unknown error");
    return false;
  }
}

export async function recordNeonAdminLogin(email: string): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql || !email.trim()) return false;

  const ready = await ensureNeonSchema();
  if (!ready) return false;

  try {
    await sql`
      UPDATE admins
      SET last_login = NOW()
      WHERE LOWER(email) = LOWER(${email.trim()});
    `;
    return true;
  } catch (err) {
    console.warn("[Neon DB] recordNeonAdminLogin caught:", err instanceof Error ? err.message : "Unknown error");
    return false;
  }
}

export async function deleteNeonAdmin(email: string): Promise<boolean> {
  const sql = getNeonSql();
  if (!sql || !email.trim()) return false;

  const ready = await ensureNeonSchema();
  if (!ready) return false;

  try {
    await sql`
      DELETE FROM admins WHERE LOWER(email) = LOWER(${email.trim()});
    `;
    return true;
  } catch (err) {
    console.warn("[Neon DB] deleteNeonAdmin caught:", err instanceof Error ? err.message : "Unknown error");
    return false;
  }
}
