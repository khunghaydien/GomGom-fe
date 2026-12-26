"use client";

import MuiButton from "@mui/material/Button";
import { useTheme } from "@mui/material/styles";
import type { InputHTMLAttributes } from "react";
import { useState } from "react";

export type FileInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export function FileInput({ className, onChange, ...props }: FileInputProps) {
  const [fileName, setFileName] = useState("");
  const theme = useTheme();
  const dark = theme.palette.mode === "dark";

  return (
    <div className={className}>
      <MuiButton
        component="label"
        variant="outlined"
        color="inherit"
        fullWidth
        sx={{
          justifyContent: "flex-start",
          height: 40,
          minHeight: 40,
          borderColor: dark ? "#475569" : "#cbd5e1",
          color: dark ? "#e2e8f0" : "#334155",
          backgroundColor: dark ? "#0f172a" : "#ffffff",
          px: 1.5,
        }}
      >
        <span className="mr-2 rounded-md bg-teal-50 px-2 py-2 text-sm font-medium text-teal-800 dark:bg-teal-950 dark:text-teal-200">
          Chọn file
        </span>
        <span className="truncate text-sm text-slate-500 dark:text-slate-400">
          {fileName || "Chưa chọn file"}
        </span>
        <input
          {...props}
          hidden
          type="file"
          onChange={(event) => {
            setFileName(event.target.files?.[0]?.name ?? "");
            onChange?.(event);
          }}
        />
      </MuiButton>
    </div>
  );
}
