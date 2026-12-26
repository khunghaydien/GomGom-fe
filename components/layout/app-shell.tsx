"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Alert, Avatar, Button } from "@/components/common";
import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/auth-provider";
import { NAV_ITEMS } from "./nav";
import { ThemeToggle } from "./theme-toggle";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, employee, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-white transition-transform lg:translate-x-0 dark:bg-slate-900",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center gap-2 px-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-sm font-bold text-white">
            GG
          </span>
          <div>
            <p className="font-semibold">GomGom</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Quản trị nội bộ</p>
          </div>
        </div>
        <nav className="flex flex-col gap-2 p-4">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium",
                  active
                    ? "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200"
                    : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Đóng menu"
        />
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col bg-slate-50 lg:pl-64 dark:bg-slate-950">
        <header className="z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50 px-4 dark:border-slate-800 dark:bg-slate-950">
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setOpen(true)}
          >
            Menu
          </Button>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              aria-label="Thông báo"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Bell className="h-5 w-5" aria-hidden />
            </button>
            <ThemeToggle />
            <span
              className="mx-2 h-6 w-px bg-slate-200 dark:bg-slate-700"
              aria-hidden
            />
            <div
              className="flex cursor-pointer items-center gap-2"
              onClick={() => {
                logout();
                router.replace("/signin");
              }}
            >
              <Avatar name={user?.name} src={user?.avatarUrl} />
              <div className="hidden text-left sm:block">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {employee ? employee.code : "Chưa có hồ sơ nhân viên"}
                </p>
              </div>
            </div>
          </div>
        </header>
        <main className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col overflow-hidden px-4 py-6">
          {!employee ? (
            <div className="mb-4 shrink-0">
              <Alert tone="warning">
                Tài khoản chưa gắn hồ sơ nhân viên. Một số thao tác tạo/sửa sẽ bị
                API từ chối. Hãy nhờ nhân viên hiện có tạo hồ sơ giúp.
              </Alert>
            </div>
          ) : null}
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        </main>
      </div>
    </div>
  );
}
