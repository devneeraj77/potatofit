import { NextRequest, NextResponse } from "next/server";
import {
  getAdminsAsync,
  sanitizeAdmin,
  createAdminAsync,
  updateAdminAsync,
  deleteAdminAsync,
  seedAdminsAsync,
} from "@/lib/admin-store";
import {
  parseSafeJsonBody,
  pickAllowedKeys,
  requireAdmin,
  safeErrorResponse,
} from "@/lib/auth-guards";

const ADMIN_CREATE_FIELDS = ["email", "name", "role", "password", "status", "notes"] as const;
const ADMIN_UPDATE_FIELDS = ["name", "role", "password", "status", "notes"] as const;

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request, { superAdminOnly: true });
  if ("response" in auth) return auth.response;

  try {
    const { admins, source } = await getAdminsAsync();
    const safeAdmins = admins.map(sanitizeAdmin);
    return NextResponse.json({
      success: true,
      source,
      count: safeAdmins.length,
      admins: safeAdmins,
    });
  } catch (error: unknown) {
    return safeErrorResponse("admin-admins-get", error, "Failed to fetch admins.");
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request, { superAdminOnly: true, checkOrigin: true });
  if ("response" in auth) return auth.response;

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(request, {
    maxBytes: 16 * 1024,
    maxDepth: 4,
  });
  if ("response" in parsed) return parsed.response;
  const body = parsed.data;

  try {
    if (body.action === "seed") {
      const res = await seedAdminsAsync();
      return NextResponse.json({
        success: true,
        seeded: res.count,
        neonSynced: res.neonSynced,
        admins: res.admins,
      });
    }

    const dto = pickAllowedKeys<Parameters<typeof createAdminAsync>[0]>(body, ADMIN_CREATE_FIELDS);
    const result = await createAdminAsync(dto as Parameters<typeof createAdminAsync>[0]);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      { success: true, neonSynced: result.neonSynced, admin: result.admin },
      { status: 201 }
    );
  } catch (error: unknown) {
    return safeErrorResponse("admin-admins-post", error, "Failed to create admin.");
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdmin(request, { superAdminOnly: true, checkOrigin: true });
  if ("response" in auth) return auth.response;

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(request, {
    maxBytes: 16 * 1024,
    maxDepth: 4,
  });
  if ("response" in parsed) return parsed.response;
  const body = parsed.data;

  try {
    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (!email) {
      return NextResponse.json({ success: false, error: "Admin email is required" }, { status: 400 });
    }

    const updates = pickAllowedKeys<Parameters<typeof updateAdminAsync>[1]>(body, ADMIN_UPDATE_FIELDS);
    const result = await updateAdminAsync(email, updates);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      neonSynced: result.neonSynced,
      admin: result.admin,
    });
  } catch (error: unknown) {
    return safeErrorResponse("admin-admins-put", error, "Failed to update admin.");
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin(request, { superAdminOnly: true, checkOrigin: true });
  if ("response" in auth) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json({ success: false, error: "Admin email is required" }, { status: 400 });
    }

    if (email.trim().toLowerCase() === auth.context.email) {
      return NextResponse.json(
        { success: false, error: "You cannot remove your own active admin account." },
        { status: 400 }
      );
    }

    const result = await deleteAdminAsync(email);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      neonSynced: result.neonSynced,
      message: "Admin account removed.",
    });
  } catch (error: unknown) {
    return safeErrorResponse("admin-admins-delete", error, "Failed to delete admin.");
  }
}
