"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Spinner } from "@/components/common";
import { useAuth } from "@/providers/auth-provider";

function GuestGuardInner({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!loading && user) {
      router.replace(searchParams.get("next") || "/projects");
    }
  }, [loading, user, router, searchParams]);

  return (
    <>
      {loading || user ? (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
          <Spinner label="Đang tải..." />
        </div>
      ) : null}
      <div className={loading || user ? "hidden" : undefined}>{children}</div>
    </>
  );
}

export function GuestGuard({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
          <Spinner />
        </div>
      }
    >
      <GuestGuardInner>{children}</GuestGuardInner>
    </Suspense>
  );
}
