import { NextRequest, NextResponse } from "next/server";
import { getBlogById, updateBlog, deleteBlog } from "@/lib/blog-store";
import {
  parseSafeJsonBody,
  pickAllowedKeys,
  requireAdmin,
  safeErrorResponse,
} from "@/lib/auth-guards";

const BLOG_UPDATE_FIELDS = [
  "title",
  "slug",
  "excerpt",
  "content",
  "categoryId",
  "coverImage",
  "tags",
  "status",
  "authorName",
  "readTimeMin",
  "seoTitle",
  "seoDescription",
  "featured",
] as const;

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  try {
    const { id } = await context.params;
    const blog = getBlogById(id);

    if (!blog) {
      return NextResponse.json({ success: false, error: "Blog not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, blog });
  } catch (error: unknown) {
    return safeErrorResponse("admin-blog-get", error, "Failed to fetch blog.");
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(request, {
    maxBytes: 128 * 1024,
    maxDepth: 6,
  });
  if ("response" in parsed) return parsed.response;

  try {
    const { id } = await context.params;
    const dto = pickAllowedKeys<Parameters<typeof updateBlog>[1]>(parsed.data, BLOG_UPDATE_FIELDS);
    const result = updateBlog(id, dto);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, blog: result.blog });
  } catch (error: unknown) {
    return safeErrorResponse("admin-blog-put", error, "Failed to update blog.");
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  try {
    const { id } = await context.params;
    const result = deleteBlog(id);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Blog post deleted" });
  } catch (error: unknown) {
    return safeErrorResponse("admin-blog-delete", error, "Failed to delete blog.");
  }
}
