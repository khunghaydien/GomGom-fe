"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Spinner } from "@/components/common";
import { useAuth } from "@/providers/auth-provider";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const blocked = loading || !user;

  useEffect(() => {
    if (!loading && !user) {
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/signin${next}`);
    }
  }, [loading, user, pathname, router]);

  return (
    <>
      {blocked ? (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
          <Spinner
            label={
              loading
                ? "Đang kiểm tra phiên đăng nhập..."
                : "Chuyển đến trang đăng nhập..."
            }
          />
        </div>
      ) : null}
      <div className={blocked ? "hidden" : undefined}>{children}</div>
    </>
  );
}
