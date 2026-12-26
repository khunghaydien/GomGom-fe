"use client";

import TextField from "@mui/material/TextField";
import type { ChangeEvent, FocusEvent, HTMLInputTypeAttribute } from "react";

export type InputProps = {
  value?: string | number;
  defaultValue?: string | number;
  name?: string;
  id?: string;
  type?: HTMLInputTypeAttribute;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  autoComplete?: string;
  autoFocus?: boolean;
  tabIndex?: number;
  maxLength?: number;
  minLength?: number;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  className?: string;
  error?: string;
  variant?: "outlined" | "filled";
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
};

export function Input({
  className,
  error,
  maxLength,
  minLength,
  min,
  max,
  step,
  readOnly,
  tabIndex,
  variant = "outlined",
  ...props
}: InputProps) {
  return (
    <TextField
      {...props}
      className={className}
      error={Boolean(error)}
      helperText={error}
      fullWidth
      size="small"
      variant={variant}
      slotProps={{
        htmlInput: {
          maxLength,
          minLength,
          min,
          max,
          step,
          readOnly,
          tabIndex,
        },
      }}
    />
  );
}
