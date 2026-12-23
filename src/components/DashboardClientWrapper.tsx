"use client";

import React from "react";
import { useRouter } from "next/navigation";
import DashboardView from "@/components/DashboardView";

export default function DashboardClientWrapper() {
  const router = useRouter();
  return <DashboardView onBackToHome={() => router.push("/")} />;
}
