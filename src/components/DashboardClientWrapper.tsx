"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import DashboardView from "@/components/DashboardView";

export default function DashboardClientWrapper() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "unauthenticated" || (status === "authenticated" && !session?.user?.email)) {
      router.replace("/signin?callbackUrl=/dashboard");
    }
  }, [status, session?.user?.email, router]);

  // Prevent browser back/forward cache from showing a stale dashboard after sign-out
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        window.location.reload();
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)] text-sm">
        Verifying session...
      </div>
    );
  }

  if (status !== "authenticated" || !session?.user?.email) {
    return null;
  }

  return <DashboardView onBackToHome={() => router.push("/")} />;
}
