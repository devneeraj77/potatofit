import { NextRequest, NextResponse } from "next/server";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/blog-store";
import {
  parseSafeJsonBody,
  pickAllowedKeys,
  requireAdmin,
  safeErrorResponse,
} from "@/lib/auth-guards";

const CATEGORY_FIELDS = ["name", "slug", "description", "color", "icon"] as const;

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  try {
    const categories = getCategories();
    return NextResponse.json({ success: true, count: categories.length, categories });
  } catch (error: unknown) {
    return safeErrorResponse("admin-categories-get", error, "Failed to fetch categories.");
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(request, {
    maxBytes: 16 * 1024,
    maxDepth: 4,
  });
  if ("response" in parsed) return parsed.response;

  try {
    const dto = pickAllowedKeys<Parameters<typeof createCategory>[0]>(parsed.data, CATEGORY_FIELDS);
    const result = createCategory(dto as Parameters<typeof createCategory>[0]);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, category: result.category }, { status: 201 });
  } catch (error: unknown) {
    return safeErrorResponse("admin-categories-post", error, "Failed to create category.");
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdmin(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(request, {
    maxBytes: 16 * 1024,
    maxDepth: 4,
  });
  if ("response" in parsed) return parsed.response;

  try {
    const id = typeof parsed.data.id === "string" ? parsed.data.id.trim() : "";
    if (!id) {
      return NextResponse.json({ success: false, error: "Category ID is required" }, { status: 400 });
    }

    const updates = pickAllowedKeys<Parameters<typeof updateCategory>[1]>(parsed.data, CATEGORY_FIELDS);
    const result = updateCategory(id, updates);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, category: result.category });
  } catch (error: unknown) {
    return safeErrorResponse("admin-categories-put", error, "Failed to update category.");
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Category ID is required" }, { status: 400 });
    }

    const result = deleteCategory(id);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Category deleted" });
  } catch (error: unknown) {
    return safeErrorResponse("admin-categories-delete", error, "Failed to delete category.");
  }
}
