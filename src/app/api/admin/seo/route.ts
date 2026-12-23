import { NextRequest, NextResponse } from "next/server";
import {
  getSeoConfig,
  updateGlobalSeo,
  updatePageSeo,
  toggleDevMode,
  saveSeoConfig,
  saveSchema,
  deleteSchema,
  toggleSchema,
  DEFAULT_GLOBAL_SEO,
  DEFAULT_PAGE_SEO,
  DEFAULT_SCHEMAS,
  PageSeoConfig,
  JsonLdSnippet,
} from "@/lib/seo-store";
import { parseSafeJsonBody, requireAdmin, safeErrorResponse } from "@/lib/auth-guards";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  try {
    const config = getSeoConfig();
    const schemas = config.global.schemas || DEFAULT_SCHEMAS;
    return NextResponse.json({
      success: true,
      config,
      stats: {
        totalPages: config.pages.length,
        staticPages: config.pages.filter((p) => p.isStatic).length,
        dynamicTemplates: config.pages.filter((p) => !p.isStatic).length,
        indexedPages: config.pages.filter((p) => p.allowIndexing).length,
        backlinksCount: config.global.backlinks.length,
        locationsCount: config.global.locations.length,
        aeoFaqsCount: config.global.aeoFaqSnippets.length,
        schemasCount: schemas.length,
        activeSchemasCount: schemas.filter((s) => s.enabled).length,
        staticSchemasCount: schemas.filter((s) => s.targetType === "static").length,
        dynamicSchemasCount: schemas.filter((s) => s.targetType === "dynamic").length,
      },
    });
  } catch (error: unknown) {
    return safeErrorResponse("admin-seo-get", error, "Failed to load SEO configuration.");
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdmin(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  const isSuper = auth.context.role === "super_admin";

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(request, {
    maxBytes: 128 * 1024,
    maxDepth: 8,
  });
  if ("response" in parsed) return parsed.response;

  try {
    const body = parsed.data;

    if (body.type === "page") {
      const pagePath = typeof body.path === "string" ? body.path.trim() : "";
      const updates =
        body.updates && typeof body.updates === "object" && !Array.isArray(body.updates)
          ? (body.updates as Partial<PageSeoConfig>)
          : null;
      const forceDevMode = Boolean(body.forceDevMode);
      if (!pagePath || !updates) {
        return NextResponse.json({ success: false, error: "Page path and updates object are required" }, { status: 400 });
      }

      const result = updatePageSeo(pagePath, updates, isSuper ? forceDevMode : false);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 403 });
      }

      return NextResponse.json({ success: true, page: result.page });
    }

    if (body.type === "global") {
      const updates =
        body.updates && typeof body.updates === "object" && !Array.isArray(body.updates)
          ? (body.updates as Parameters<typeof updateGlobalSeo>[0])
          : null;
      if (!updates) {
        return NextResponse.json({ success: false, error: "Updates object is required" }, { status: 400 });
      }
      const result = updateGlobalSeo(updates);
      return NextResponse.json({ success: true, global: result.global });
    }

    if (body.type === "save_schema") {
      const snippet =
        body.snippet && typeof body.snippet === "object" && !Array.isArray(body.snippet)
          ? (body.snippet as JsonLdSnippet)
          : null;
      const forceDevMode = Boolean(body.forceDevMode);
      if (!snippet || typeof snippet.name !== "string" || typeof snippet.jsonContent !== "string") {
        return NextResponse.json({ success: false, error: "Snippet name and JSON content are required" }, { status: 400 });
      }
      const result = saveSchema(snippet, isSuper ? forceDevMode : false);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 403 });
      }
      return NextResponse.json({ success: true, snippet: result.snippet });
    }

    if (body.type === "toggle_schema") {
      const id = typeof body.id === "string" ? body.id.trim() : "";
      const enabled = typeof body.enabled === "boolean" ? body.enabled : undefined;
      const forceDevMode = Boolean(body.forceDevMode);
      if (!id) {
        return NextResponse.json({ success: false, error: "Schema ID is required" }, { status: 400 });
      }
      const result = toggleSchema(id, Boolean(enabled), isSuper ? forceDevMode : false);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 403 });
      }
      return NextResponse.json({ success: true, enabled: result.enabled });
    }

    if (body.type === "delete_schema") {
      const id = typeof body.id === "string" ? body.id.trim() : "";
      const forceDevMode = Boolean(body.forceDevMode);
      if (!id) {
        return NextResponse.json({ success: false, error: "Schema ID is required" }, { status: 400 });
      }
      const result = deleteSchema(id, isSuper ? forceDevMode : false);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 403 });
      }
      return NextResponse.json({ success: true, message: "Schema deleted successfully" });
    }

    if (body.type === "add_page") {
      const page =
        body.page && typeof body.page === "object" && !Array.isArray(body.page)
          ? (body.page as PageSeoConfig)
          : null;
      if (!page || typeof page.path !== "string" || !page.path.trim()) {
        return NextResponse.json({ success: false, error: "Valid page config required" }, { status: 400 });
      }

      const store = getSeoConfig();
      if (store.pages.some((p) => p.path === page.path)) {
        return NextResponse.json({ success: false, error: "Page already registered" }, { status: 400 });
      }

      store.pages.push(page);
      store.updatedAt = new Date().toISOString();
      saveSeoConfig(store);
      return NextResponse.json({ success: true, pages: store.pages });
    }

    return NextResponse.json({ success: false, error: "Unknown update type" }, { status: 400 });
  } catch (error: unknown) {
    return safeErrorResponse("admin-seo-put", error, "Failed to update SEO config.");
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request, { checkOrigin: true });
  if ("response" in auth) return auth.response;

  const isSuper = auth.context.role === "super_admin";

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(request, {
    maxBytes: 128 * 1024,
    maxDepth: 8,
  });
  if ("response" in parsed) return parsed.response;

  try {
    const body = parsed.data;

    if (body.action === "toggle_dev_mode") {
      if (!isSuper) {
        return NextResponse.json({ success: false, error: "Super admin privileges required." }, { status: 403 });
      }
      const enabled = typeof body.enabled === "boolean" ? body.enabled : undefined;
      const newStatus = toggleDevMode(enabled);
      return NextResponse.json({ success: true, devModeEnabled: newStatus });
    }

    if (body.action === "save_schema") {
      const snippet =
        body.snippet && typeof body.snippet === "object" && !Array.isArray(body.snippet)
          ? (body.snippet as JsonLdSnippet)
          : null;
      const forceDevMode = Boolean(body.forceDevMode);
      if (!snippet || typeof snippet.name !== "string" || typeof snippet.jsonContent !== "string") {
        return NextResponse.json({ success: false, error: "Snippet name and JSON content are required" }, { status: 400 });
      }
      const result = saveSchema(snippet, isSuper ? forceDevMode : false);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 403 });
      }
      return NextResponse.json({ success: true, snippet: result.snippet });
    }

    if (body.action === "toggle_schema") {
      const id = typeof body.id === "string" ? body.id.trim() : "";
      const enabled = Boolean(body.enabled);
      const forceDevMode = Boolean(body.forceDevMode);
      if (!id) {
        return NextResponse.json({ success: false, error: "Schema ID is required" }, { status: 400 });
      }
      const result = toggleSchema(id, enabled, isSuper ? forceDevMode : false);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 403 });
      }
      return NextResponse.json({ success: true, enabled: result.enabled });
    }

    if (body.action === "delete_schema") {
      const id = typeof body.id === "string" ? body.id.trim() : "";
      const forceDevMode = Boolean(body.forceDevMode);
      if (!id) {
        return NextResponse.json({ success: false, error: "Schema ID is required" }, { status: 400 });
      }
      const result = deleteSchema(id, isSuper ? forceDevMode : false);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 403 });
      }
      return NextResponse.json({ success: true, message: "Schema deleted successfully" });
    }

    if (body.action === "reset_defaults") {
      if (!isSuper) {
        return NextResponse.json({ success: false, error: "Super admin privileges required." }, { status: 403 });
      }
      const freshData = {
        global: {
          ...DEFAULT_GLOBAL_SEO,
          schemas: DEFAULT_SCHEMAS,
        },
        pages: DEFAULT_PAGE_SEO,
        updatedAt: new Date().toISOString(),
      };
      saveSeoConfig(freshData);
      return NextResponse.json({ success: true, config: freshData });
    }

    return NextResponse.json({ success: false, error: "Unknown action" }, { status: 400 });
  } catch (error: unknown) {
    return safeErrorResponse("admin-seo-post", error, "Failed to execute SEO action.");
  }
}
