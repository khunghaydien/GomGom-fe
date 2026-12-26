"use client";

import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import type { ChangeEvent, FocusEvent, HTMLInputTypeAttribute, MouseEvent } from "react";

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
  type,
  disabled,
  ...props
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  function togglePasswordVisibility(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    setShowPassword((current) => !current);
  }

  return (
    <TextField
      {...props}
      type={isPassword ? (showPassword ? "text" : "password") : type}
      disabled={disabled}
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
        ...(isPassword
          ? {
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      type="button"
                      aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      onClick={togglePasswordVisibility}
                      onMouseDown={(event) => event.preventDefault()}
                      edge="end"
                      disabled={disabled}
                      size="small"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }
          : {}),
      }}
    />
  );
}
