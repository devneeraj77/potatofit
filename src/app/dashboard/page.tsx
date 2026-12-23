import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import DashboardClientWrapper from "@/components/DashboardClientWrapper";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/signin?callbackUrl=/dashboard");
  }

  return <DashboardClientWrapper />;
}
