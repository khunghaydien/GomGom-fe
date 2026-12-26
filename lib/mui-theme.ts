"use client";

import { createTheme, type PaletteMode } from "@mui/material/styles";

export function createMuiTheme(mode: PaletteMode) {
  const dark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: dark ? "#2dd4bf" : "#0f766e",
        dark: dark ? "#14b8a6" : "#115e59",
        contrastText: dark ? "#042f2e" : "#ffffff",
      },
      secondary: {
        main: dark ? "#e2e8f0" : "#0f172a",
        dark: dark ? "#cbd5e1" : "#1e293b",
        contrastText: dark ? "#0f172a" : "#ffffff",
      },
      error: {
        main: "#e11d48",
        dark: "#be123c",
      },
      text: {
        primary: dark ? "#f8fafc" : "#0f172a",
        secondary: dark ? "#94a3b8" : "#64748b",
      },
      divider: dark ? "#334155" : "#e2e8f0",
      background: {
        default: dark ? "#020617" : "#f8fafc",
        paper: dark ? "#0f172a" : "#ffffff",
      },
    },
    shape: {
      borderRadius: 8,
    },
    typography: {
      fontFamily: "var(--font-geist-sans), Arial, Helvetica, sans-serif",
      button: {
        textTransform: "none",
        fontWeight: 500,
      },
    },
    components: {
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 8,
            boxShadow: "none",
          },
          sizeSmall: {
            minHeight: 32,
            paddingInline: 8,
            fontSize: 12,
          },
          sizeMedium: {
            minHeight: 40,
            paddingInline: 16,
            fontSize: 14,
          },
          sizeLarge: {
            minHeight: 48,
            paddingInline: 24,
            fontSize: 16,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundColor: dark ? "#0f172a" : "#ffffff",
            fontSize: 14,
            "&:not(.MuiInputBase-multiline)": {
              height: 40,
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: dark ? "#475569" : "#cbd5e1",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: dark ? "#475569" : "#cbd5e1",
              borderWidth: 1,
              boxShadow: "none",
            },
          },
          input: {
            outline: "none",
            "&:not(.MuiInputBase-inputMultiline)": {
              height: "100%",
              boxSizing: "border-box",
              paddingTop: 0,
              paddingBottom: 0,
            },
          },
          notchedOutline: {
            borderColor: dark ? "#475569" : "#cbd5e1",
          },
        },
      },
      MuiFilledInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: dark ? "#1e293b" : "#f1f5f9",
            overflow: "hidden",
            "&:not(.MuiInputBase-multiline)": {
              height: 40,
            },
            "&:before, &:after": {
              display: "none",
            },
            "&:hover": {
              backgroundColor: dark ? "#1e293b" : "#f1f5f9",
            },
            "&.Mui-focused": {
              backgroundColor: dark ? "#1e293b" : "#f1f5f9",
              boxShadow: "none",
            },
            "&.Mui-focused:hover": {
              backgroundColor: dark ? "#1e293b" : "#f1f5f9",
            },
          },
          input: {
            outline: "none",
            "&:not(.MuiInputBase-inputMultiline)": {
              height: "100%",
              boxSizing: "border-box",
              paddingTop: 0,
              paddingBottom: 0,
            },
          },
        },
      },
      MuiInputBase: {
        styleOverrides: {
          input: {
            outline: "none",
            "&::placeholder": {
              color: dark ? "#64748b" : "#94a3b8",
              opacity: 1,
            },
          },
        },
      },
      MuiCheckbox: {
        defaultProps: {
          color: "primary",
          size: "small",
        },
        styleOverrides: {
          root: {
            padding: 4,
            color: dark ? "#64748b" : "#94a3b8",
            "&.Mui-checked": {
              color: dark ? "#2dd4bf" : "#0f766e",
            },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          select: {
            display: "flex",
            alignItems: "center",
            minHeight: "0 !important",
            height: "100%",
            boxSizing: "border-box",
            paddingTop: 0,
            paddingBottom: 0,
          },
          icon: {
            color: dark ? "#94a3b8" : "#64748b",
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            marginTop: 8,
            borderRadius: 12,
            border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
            boxShadow: dark
              ? "0 12px 32px rgb(2 6 23 / 0.45)"
              : "0 12px 32px rgb(15 23 42 / 0.1)",
          },
          list: {
            display: "flex",
            flexDirection: "column",
            gap: 8,
            paddingTop: 8,
            paddingBottom: 8,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            fontSize: 14,
            height: "40px !important",
            minHeight: "40px !important",
            marginInline: 8,
            paddingTop: 0,
            paddingBottom: 0,
            borderRadius: 8,
            "&.Mui-selected": {
              backgroundColor: dark ? "#134e4a" : "#f0fdfa",
              color: dark ? "#99f6e4" : "#0f766e",
            },
            "&.Mui-selected:hover": {
              backgroundColor: dark ? "#115e59" : "#ccfbf1",
            },
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: {
            marginLeft: 0,
            fontSize: 12,
          },
        },
      },
      MuiTableContainer: {
        styleOverrides: {
          root: {
            backgroundColor: dark ? "#0f172a" : "#ffffff",
            boxShadow: "none",
          },
        },
      },
      MuiTable: {
        styleOverrides: {
          root: {
            borderCollapse: "separate",
            borderSpacing: 0,
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            height: 40,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: "none",
            height: 40,
            padding: "0 16px",
            fontSize: 14,
            verticalAlign: "middle",
            boxSizing: "border-box",
          },
          head: {
            color: dark ? "#94a3b8" : "#64748b",
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            backgroundColor: dark ? "#1e293b" : "#f1f5f9",
          },
          body: {
            color: dark ? "#e2e8f0" : "#334155",
            backgroundColor: dark ? "#0f172a" : "#ffffff",
            "& a.table-code-link": {
              color: dark ? "#5eead4" : "#0f766e",
              fontSize: "inherit",
              fontWeight: 500,
            },
            "& a.table-name-link": {
              color: dark ? "#ffffff" : "#0f172a",
              fontSize: "inherit",
              fontWeight: 500,
            },
          },
        },
      },
    },
  });
}
