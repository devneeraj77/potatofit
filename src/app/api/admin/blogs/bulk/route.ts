import { NextRequest, NextResponse } from "next/server";
import {
  bulkUpdateBlogs,
  bulkToggleBlogStatus,
  bulkDeleteBlogs,
} from "@/lib/blog-store";
import { parseSafeJsonBody, requireAdmin, safeErrorResponse } from "@/lib/auth-guards";

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(request, {
    maxBytes: 32 * 1024,
    maxDepth: 4,
  });
  if ("response" in parsed) return parsed.response;

  try {
    const body = parsed.data;
    const rawIds = body.ids;
    const action = typeof body.action === "string" ? body.action : "";
    const status = typeof body.status === "string" ? body.status : "";
    const categoryId = typeof body.categoryId === "string" ? body.categoryId : "";

    if (!Array.isArray(rawIds) || rawIds.length === 0 || rawIds.length > 100) {
      return NextResponse.json(
        { success: false, error: "Please select between 1 and 100 articles." },
        { status: 400 }
      );
    }

    const ids = rawIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0 && id.length <= 120);
    if (ids.length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid article IDs provided." },
        { status: 400 }
      );
    }

    if (!action) {
      return NextResponse.json(
        { success: false, error: "Missing required bulk action parameter." },
        { status: 400 }
      );
    }

    if (action === "toggle_status") {
      const res = bulkToggleBlogStatus(ids);
      return NextResponse.json({
        success: true,
        count: res.count,
        message: `Toggled publication status for ${res.count} article${res.count > 1 ? "s" : ""}.`,
        updatedBlogs: res.updatedBlogs,
      });
    }

    if (action === "update_status") {
      if (!["published", "draft", "archived"].includes(status)) {
        return NextResponse.json(
          { success: false, error: "Invalid or missing status ('published', 'draft', or 'archived')." },
          { status: 400 }
        );
      }
      const res = bulkUpdateBlogs(ids, { status: status as "published" | "draft" | "archived" });
      return NextResponse.json({
        success: true,
        count: res.count,
        message: `Set status to "${status}" for ${res.count} article${res.count > 1 ? "s" : ""}.`,
        updatedBlogs: res.updatedBlogs,
      });
    }

    if (action === "update_category") {
      if (!categoryId) {
        return NextResponse.json(
          { success: false, error: "Please choose a category to assign." },
          { status: 400 }
        );
      }
      const res = bulkUpdateBlogs(ids, { categoryId });
      return NextResponse.json({
        success: true,
        count: res.count,
        message: `Updated category to "${res.updatedBlogs[0]?.categoryName || "selected category"}" for ${res.count} article${res.count > 1 ? "s" : ""}.`,
        updatedBlogs: res.updatedBlogs,
      });
    }

    if (action === "delete") {
      const res = bulkDeleteBlogs(ids);
      return NextResponse.json({
        success: true,
        count: res.count,
        message: `Permanently deleted ${res.count} article${res.count > 1 ? "s" : ""}.`,
      });
    }

    return NextResponse.json(
      { success: false, error: "Unknown bulk action." },
      { status: 400 }
    );
  } catch (error: unknown) {
    return safeErrorResponse("admin-blogs-bulk", error, "Bulk operation failed.");
  }
}
