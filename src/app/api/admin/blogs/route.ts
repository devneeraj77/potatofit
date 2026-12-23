import { NextRequest, NextResponse } from "next/server";
import { getBlogs, createBlog } from "@/lib/blog-store";
import {
  parseSafeJsonBody,
  pickAllowedKeys,
  requireAdmin,
  safeErrorResponse,
} from "@/lib/auth-guards";

const BLOG_FIELDS = [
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

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.toLowerCase().slice(0, 120);

    let blogs = getBlogs();

    if (category && category !== "all") {
      blogs = blogs.filter((b) => b.categoryId === category);
    }

    if (status && status !== "all") {
      blogs = blogs.filter((b) => b.status === status);
    }

    if (search) {
      blogs = blogs.filter(
        (b) =>
          b.title.toLowerCase().includes(search) ||
          b.excerpt.toLowerCase().includes(search) ||
          b.tags.some((t) => t.toLowerCase().includes(search))
      );
    }

    return NextResponse.json({ success: true, count: blogs.length, blogs });
  } catch (error: unknown) {
    return safeErrorResponse("admin-blogs-get", error, "Failed to fetch blogs.");
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(request, {
    maxBytes: 128 * 1024,
    maxDepth: 6,
  });
  if ("response" in parsed) return parsed.response;

  try {
    const dto = pickAllowedKeys<Parameters<typeof createBlog>[0]>(parsed.data, BLOG_FIELDS);
    const result = createBlog(dto as Parameters<typeof createBlog>[0]);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, blog: result.blog }, { status: 201 });
  } catch (error: unknown) {
    return safeErrorResponse("admin-blogs-post", error, "Failed to create blog post.");
  }
}
