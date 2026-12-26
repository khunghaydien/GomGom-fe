"use client";

import TextField from "@mui/material/TextField";
import type { ChangeEvent, FocusEvent } from "react";

export type TextareaProps = {
  value?: string;
  defaultValue?: string;
  name?: string;
  id?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  minLength?: number;
  className?: string;
  error?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlur?: (
    event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
};

export function Textarea({
  className,
  error,
  maxLength,
  minLength,
  readOnly,
  ...props
}: TextareaProps) {
  return (
    <TextField
      {...props}
      className={className}
      error={Boolean(error)}
      helperText={error}
      fullWidth
      size="small"
      variant="outlined"
      multiline
      minRows={4}
      slotProps={{
        htmlInput: {
          maxLength,
          minLength,
          readOnly,
        },
      }}
    />
  );
}
