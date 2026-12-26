"use client";

import { ThemeProvider } from "@mui/material/styles";
import { useMemo, type ReactNode } from "react";
import { createMuiTheme } from "@/lib/mui-theme";
import { useThemeMode } from "./theme-provider";

export function MuiProvider({ children }: { children: ReactNode }) {
  const { theme } = useThemeMode();
  const muiTheme = useMemo(() => createMuiTheme(theme), [theme]);

  return <ThemeProvider theme={muiTheme}>{children}</ThemeProvider>;
}
