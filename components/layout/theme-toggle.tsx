"use client";

import { Moon, Sun } from "lucide-react";
import { useThemeMode } from "@/providers/theme-provider";

export function ThemeToggle() {
  const { toggleTheme } = useThemeMode();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Đổi giao diện sáng tối"
      className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      <span className="dark:hidden">
        <Moon className="h-5 w-5" aria-hidden />
      </span>
      <span className="hidden dark:inline">
        <Sun className="h-5 w-5" aria-hidden />
      </span>
    </button>
  );
}
