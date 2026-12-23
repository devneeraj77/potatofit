import React from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getAuthenticatedContext } from "@/lib/auth-guards";
import AdminLayoutClient from "@/components/admin/AdminLayoutClient";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerStore = await headers();
  const pathname = headerStore.get("x-pathname") || "";
  const isLoginRoute =
    pathname === "/admin/login" || pathname.startsWith("/admin/login/");

  if (!isLoginRoute) {
    const context = await getAuthenticatedContext();
    if (!context || !context.isAdmin) {
      notFound();
    }
  }

  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
