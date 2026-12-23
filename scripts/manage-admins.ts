#!/usr/bin/env tsx

import readline from "node:readline";
import {
  getAdminsAsync,
  getAdminByEmailAsync,
  createAdminAsync,
  updateAdminAsync,
  deleteAdminAsync,
  seedAdminsAsync,
  sanitizeAdmin,
  type AdminUser,
} from "../src/lib/admin-store";
import { isNeonConfigured, setNeonDatabaseUrlOverride } from "../src/lib/neon";
import { validateStrongPassword } from "../src/lib/password-crypto";

const rawArgs = process.argv.slice(2);
const extractedDbFlag = rawArgs.find((a) => a.startsWith("--db-url="));
if (extractedDbFlag) {
  setNeonDatabaseUrlOverride(extractedDbFlag.slice("--db-url=".length));
}
const args = rawArgs.filter((a) => !a.startsWith("--db-url="));
const command = args[0]?.toLowerCase();

const ALLOWED_ROLES = new Set<AdminUser["role"]>(["super_admin", "admin", "editor"]);
const ALLOWED_STATUSES = new Set<AdminUser["status"]>(["active", "suspended"]);

function parseFlags(slice: string[]) {
  const positionals: string[] = [];
  const flags: Record<string, string | boolean> = {};

  for (const raw of slice) {
    if (raw.startsWith("--")) {
      const stripped = raw.slice(2);
      const eq = stripped.indexOf("=");
      if (eq === -1) {
        flags[stripped.toLowerCase()] = true;
      } else {
        const key = stripped.slice(0, eq).toLowerCase();
        const val = stripped.slice(eq + 1).replace(/^["']|["']$/g, "");
        flags[key] = val;
      }
    } else {
      positionals.push(raw);
    }
  }
  return { positionals, flags };
}

function askText(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function askHidden(question: string): Promise<string> {
  if (!process.stdin.isTTY) {
    return askText(question);
  }

  return new Promise((resolve) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    stdout.write(question);

    let value = "";
    const wasRaw = stdin.isRaw;
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    const onData = (ch: string) => {
      if (ch === "\n" || ch === "\r" || ch === "\u0004") {
        stdin.setRawMode?.(Boolean(wasRaw));
        stdin.pause();
        stdin.removeListener("data", onData);
        stdout.write("\n");
        resolve(value);
      } else if (ch === "\u0003") {
        stdin.setRawMode?.(Boolean(wasRaw));
        stdout.write("\nAborted.\n");
        process.exit(130);
      } else if (ch === "\u007f" || ch === "\b") {
        if (value.length > 0) {
          value = value.slice(0, -1);
          stdout.write("\b \b");
        }
      } else if (ch >= " ") {
        value += ch;
        stdout.write("*");
      }
    };

    stdin.on("data", onData);
  });
}

async function resolveStrongPassword(
  explicitFlag: string | boolean | undefined,
  promptLabel: string,
  requireConfirm = true
): Promise<string> {
  if (typeof explicitFlag === "string" && explicitFlag.length > 0) {
    const check = validateStrongPassword(explicitFlag);
    if (!check.valid) {
      throw new Error(check.error || "Password does not meet strength requirements.");
    }
    return explicitFlag;
  }

  if (!process.stdin.isTTY) {
    throw new Error(
      "Password required in non-interactive mode. Pass --password=<strong-password>."
    );
  }

  const first = await askHidden(promptLabel);
  const check = validateStrongPassword(first);
  if (!check.valid) {
    throw new Error(check.error || "Password does not meet strength requirements.");
  }

  if (requireConfirm) {
    const second = await askHidden("Confirm password: ");
    if (first !== second) {
      throw new Error("Passwords do not match.");
    }
  }

  return first;
}

function printHelp() {
  console.log(`
\x1b[1mUchitatvam Admin Terminal CRUD (No .env Required)\x1b[0m
--------------------------------------------------------------------------------
Usage:
  npm run admin:manage                     Interactive CRUD menu (TTY)
  npm run admin:seed [-- --password=...]   Seed default super admins (scrypt hashed)
  npm run admin:list                       List all admins and auth status
  npm run admin:create -- <email> <name> [--role=admin] [--notes="..."] [--password=...]
  npm run admin:manage read <email>        Inspect a single admin record
  npm run admin:update -- <email> [--name="..."] [--role=...] [--status=active|suspended] [--password=...]
  npm run admin:manage password <email> [--password=...]
  npm run admin:delete -- <email>          Delete an admin account

Notes:
  • Neon PostgreSQL is used automatically when DATABASE_URL is set or --db-url=... is passed.
  • Falls back cleanly to data/admins.json when no Neon connection string is provided.
  • No ADMIN_PASSCODE env var needed — passwords are stored as salted scrypt hashes in password_hash.
  • Omit --password=... in an interactive terminal to enter passwords hidden with asterisks.
  • Pass --only-unset to seed to avoid overwriting existing admin password hashes.
`);
}

function printTable(admins: AdminUser[], source: "neon" | "local") {
  const label = source === "neon" ? "Neon PostgreSQL" : "Local JSON Fallback (data/admins.json)";
  console.log(`\n\x1b[1mRegistered Uchitatvam Administrators — ${label}\x1b[0m`);
  console.log("---------------------------------------------------------------------------------------------------");
  console.log(
    "EMAIL".padEnd(32) +
      "NAME".padEnd(22) +
      "ROLE".padEnd(13) +
      "STATUS".padEnd(11) +
      "PASS HASH".padEnd(10) +
      "CREATED"
  );
  console.log("---------------------------------------------------------------------------------------------------");
  for (const a of admins) {
    const roleColor =
      a.role === "super_admin" ? "\x1b[35m" : a.role === "admin" ? "\x1b[33m" : "\x1b[36m";
    const statusColor = a.status === "active" ? "\x1b[32m" : "\x1b[31m";
    const hashStatus = a.passwordHash ? "\x1b[32mSET\x1b[0m" : "\x1b[31mUNSET\x1b[0m";
    const hashPad = a.passwordHash ? "       " : "     ";
    const createdStr = a.createdAt ? a.createdAt.split("T")[0] : "—";

    console.log(
      `${a.email.padEnd(32)}${a.name.slice(0, 20).padEnd(22)}${roleColor}${a.role.padEnd(13)}\x1b[0m${statusColor}${a.status.padEnd(11)}\x1b[0m${hashStatus}${hashPad}${createdStr}`
    );
  }
  console.log("---------------------------------------------------------------------------------------------------\n");
}

async function handleSeed(rest: string[]) {
  const { flags } = parseFlags(rest);
  const onlyUnset = Boolean(flags["only-unset"]);
  const skipPassword = Boolean(flags["no-password"]);

  let password: string | undefined;
  if (!skipPassword) {
    password = await resolveStrongPassword(
      flags.password,
      "Set password for seeded admins (8+ chars, A-Z, a-z, 0-9): "
    );
  }

  const res = await seedAdminsAsync({ password, onlyUnset });
  if (res.error) {
    console.error(`\x1b[31mError:\x1b[0m ${res.error}`);
    process.exit(1);
  }

  console.log(
    `\x1b[32m✔ Seed complete.\x1b[0m Total: ${res.admins.length} | Added: ${res.count} | Password hashes set: ${res.updatedPasswords}`
  );
  if (res.neonSynced) {
    console.log("\x1b[32m✔ Neon PostgreSQL:\x1b[0m Schema migrated (password_hash, last_login) and admins synced.");
  } else if (isNeonConfigured()) {
    console.log("\x1b[33m⚠ Neon PostgreSQL:\x1b[0m Configured, but sync did not succeed. Check DATABASE_URL / network access.");
  } else {
    console.log("\x1b[33mℹ Local Mode:\x1b[0m Saved to data/admins.json. Pass DATABASE_URL or --db-url=... to sync directly to Neon.");
  }
  const latest = await getAdminsAsync({ includeHash: true });
  printTable(latest.admins, latest.source);
}

async function handleList() {
  const { admins, source } = await getAdminsAsync({ includeHash: true });
  if (admins.length === 0) {
    console.log("No administrators found. Run `npm run admin:seed` first.");
    return;
  }
  printTable(admins, source);
}

async function handleRead(rest: string[]) {
  const { positionals } = parseFlags(rest);
  const email = positionals[0];
  if (!email) {
    console.error("\x1b[31mError:\x1b[0m <email> is required.");
    process.exit(1);
  }
  const found = await getAdminByEmailAsync(email);
  if (!found) {
    console.error(`\x1b[31mNot found:\x1b[0m No admin record for ${email}`);
    process.exit(1);
  }
  console.log(
    JSON.stringify(
      {
        ...sanitizeAdmin(found),
        storage: isNeonConfigured() ? "neon" : "local",
        hasPassword: Boolean(found.passwordHash),
      },
      null,
      2
    )
  );
}

async function handleCreate(rest: string[]) {
  const { positionals, flags } = parseFlags(rest);
  let email = positionals[0] || (typeof flags.email === "string" ? flags.email : "");
  let name = positionals[1] || (typeof flags.name === "string" ? flags.name : "");
  let rawRole = positionals[2] || (typeof flags.role === "string" ? flags.role : "admin");
  const notes = typeof flags.notes === "string" ? flags.notes : undefined;

  if (!email && process.stdin.isTTY) {
    email = await askText("Admin email: ");
  }
  if (!name && process.stdin.isTTY) {
    name = await askText("Full name: ");
  }
  if (!positionals[2] && typeof flags.role !== "string" && process.stdin.isTTY) {
    const chosen = await askText("Role [super_admin / admin / editor] (default: admin): ");
    if (chosen) rawRole = chosen;
  }

  if (!email || !name) {
    console.error("\x1b[31mError:\x1b[0m Both <email> and <name> are required.");
    process.exit(1);
  }

  const role: AdminUser["role"] = ALLOWED_ROLES.has(rawRole as AdminUser["role"])
    ? (rawRole as AdminUser["role"])
    : "admin";

  const password = await resolveStrongPassword(
    flags.password,
    "Set password (8+ chars, A-Z, a-z, 0-9): "
  );

  const res = await createAdminAsync({ email, name, role, notes, password });
  if (!res.success) {
    console.error(`\x1b[31mError:\x1b[0m ${res.error}`);
    process.exit(1);
  }

  console.log("\x1b[32m✔ Admin created:\x1b[0m");
  console.log(JSON.stringify(res.admin, null, 2));
}

async function handleUpdate(rest: string[]) {
  const { positionals, flags } = parseFlags(rest);
  const email = positionals[0] || (typeof flags.email === "string" ? flags.email : "");
  if (!email) {
    console.error("\x1b[31mError:\x1b[0m <email> is required.");
    process.exit(1);
  }

  const updates: Partial<AdminUser> & { password?: string } = {};
  if (typeof flags.name === "string") updates.name = flags.name;
  if (typeof flags.notes === "string") updates.notes = flags.notes;
  if (typeof flags.role === "string") {
    if (!ALLOWED_ROLES.has(flags.role as AdminUser["role"])) {
      console.error("\x1b[31mError:\x1b[0m Role must be super_admin, admin, or editor.");
      process.exit(1);
    }
    updates.role = flags.role as AdminUser["role"];
  }
  if (typeof flags.status === "string") {
    if (!ALLOWED_STATUSES.has(flags.status as AdminUser["status"])) {
      console.error("\x1b[31mError:\x1b[0m Status must be active or suspended.");
      process.exit(1);
    }
    updates.status = flags.status as AdminUser["status"];
  }
  if (typeof flags.password === "string" || flags.password === true) {
    updates.password = await resolveStrongPassword(
      flags.password,
      "New password (8+ chars, A-Z, a-z, 0-9): "
    );
  }

  if (Object.keys(updates).length === 0) {
    console.error("\x1b[31mError:\x1b[0m Specify at least one field (--name, --role, --status, --notes, --password).");
    process.exit(1);
  }

  const res = await updateAdminAsync(email, updates);
  if (!res.success) {
    console.error(`\x1b[31mError:\x1b[0m ${res.error}`);
    process.exit(1);
  }

  console.log(`\x1b[32m✔ Admin updated (${email}):\x1b[0m`);
  console.log(JSON.stringify(res.admin, null, 2));
}

async function handlePassword(rest: string[]) {
  const { positionals, flags } = parseFlags(rest);
  let email = positionals[0] || (typeof flags.email === "string" ? flags.email : "");
  if (!email && process.stdin.isTTY) {
    email = await askText("Admin email: ");
  }
  if (!email) {
    console.error("\x1b[31mError:\x1b[0m <email> is required.");
    process.exit(1);
  }

  const password = await resolveStrongPassword(
    flags.password,
    "New password (8+ chars, A-Z, a-z, 0-9): "
  );

  const res = await updateAdminAsync(email, { password });
  if (!res.success) {
    console.error(`\x1b[31mError:\x1b[0m ${res.error}`);
    process.exit(1);
  }
  console.log(`\x1b[32m✔ Password hash updated for ${email}.\x1b[0m`);
}

async function handleDelete(rest: string[]) {
  const { positionals, flags } = parseFlags(rest);
  let email = positionals[0] || (typeof flags.email === "string" ? flags.email : "");
  if (!email && process.stdin.isTTY) {
    email = await askText("Admin email to delete: ");
  }
  if (!email) {
    console.error("\x1b[31mError:\x1b[0m <email> is required.");
    process.exit(1);
  }

  if (!flags.force && process.stdin.isTTY) {
    const confirm = await askText(`Delete admin "${email}"? Type YES to confirm: `);
    if (confirm !== "YES") {
      console.log("Cancelled.");
      return;
    }
  }

  const res = await deleteAdminAsync(email);
  if (!res.success) {
    console.error(`\x1b[31mError:\x1b[0m ${res.error}`);
    process.exit(1);
  }
  console.log(`\x1b[32m✔ Deleted administrator ${email}.\x1b[0m`);
}

async function runInteractiveMenu() {
  console.log("\n\x1b[1mUchitatvam Admin CRUD (Local File Store · No .env)\x1b[0m");
  let active = true;
  while (active) {
    console.log(
      "\n[1] List admins\n[2] Seed default admins\n[3] Create admin\n[4] Read admin\n[5] Update admin\n[6] Reset password\n[7] Delete admin\n[0] Exit"
    );
    const choice = await askText("\nSelect option: ");
    try {
      switch (choice) {
        case "1":
          await handleList();
          break;
        case "2":
          await handleSeed([]);
          break;
        case "3":
          await handleCreate([]);
          break;
        case "4": {
          const email = await askText("Admin email: ");
          await handleRead([email]);
          break;
        }
        case "5": {
          const email = await askText("Admin email: ");
          const name = await askText("New name (blank = skip): ");
          const role = await askText("New role [super_admin/admin/editor] (blank = skip): ");
          const status = await askText("New status [active/suspended] (blank = skip): ");
          const updateArgs = [email];
          if (name) updateArgs.push(`--name=${name}`);
          if (role) updateArgs.push(`--role=${role}`);
          if (status) updateArgs.push(`--status=${status}`);
          await handleUpdate(updateArgs);
          break;
        }
        case "6":
          await handlePassword([]);
          break;
        case "7":
          await handleDelete([]);
          break;
        case "0":
        case "q":
        case "exit":
          active = false;
          break;
        default:
          console.log("Invalid selection.");
      }
    } catch (err) {
      console.error(`\x1b[31mError:\x1b[0m`, err instanceof Error ? err.message : err);
    }
  }
}

async function main() {
  const rest = args.slice(1);
  switch (command) {
    case "seed":
      await handleSeed(rest);
      break;
    case "list":
    case "ls":
      await handleList();
      break;
    case "read":
    case "get":
      await handleRead(rest);
      break;
    case "create":
    case "add":
      await handleCreate(rest);
      break;
    case "update":
    case "edit":
      await handleUpdate(rest);
      break;
    case "password":
    case "reset-password":
      await handlePassword(rest);
      break;
    case "delete":
    case "rm":
    case "remove":
      await handleDelete(rest);
      break;
    case "help":
    case "--help":
    case "-h":
      printHelp();
      break;
    case undefined:
      if (process.stdin.isTTY) {
        await runInteractiveMenu();
      } else {
        printHelp();
      }
      break;
    default:
      printHelp();
      process.exit(1);
  }
}

main().catch((err) => {
  console.error("\x1b[31mCLI Error:\x1b[0m", err instanceof Error ? err.message : err);
  process.exit(1);
});
