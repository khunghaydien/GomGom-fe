"use client";

import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import type { ChangeEvent, FocusEvent } from "react";

export type SelectOption = {
  value: string;
  label: string;
};

export type SelectProps = {
  value?: string;
  defaultValue?: string;
  name?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  variant?: "outlined" | "filled";
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
};

export function Select({
  className,
  error,
  options,
  placeholder,
  variant = "outlined",
  onChange,
  ...props
}: SelectProps) {
  return (
    <TextField
      {...props}
      select
      className={className}
      error={Boolean(error)}
      helperText={error}
      fullWidth
      size="small"
      variant={variant}
      onChange={onChange}
      slotProps={{
        select: {
          displayEmpty: Boolean(placeholder),
        },
      }}
    >
      {placeholder ? <MenuItem value="">{placeholder}</MenuItem> : null}
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
