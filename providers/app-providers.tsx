"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "./auth-provider";
import { MuiProvider } from "./mui-provider";
import { QueryProvider } from "./query-provider";
import { ThemeProvider } from "./theme-provider";
import { ToastProvider } from "./toast-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <MuiProvider>
        <QueryProvider>
          <ToastProvider>
            <AuthProvider>{children}</AuthProvider>
          </ToastProvider>
        </QueryProvider>
      </MuiProvider>
    </ThemeProvider>
  );
}
