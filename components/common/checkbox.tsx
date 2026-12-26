"use client";

import MuiCheckbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import type { ChangeEvent, ReactNode } from "react";

export type CheckboxProps = {
  id?: string;
  name?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  label?: ReactNode;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function Checkbox({ className, label, id, ...props }: CheckboxProps) {
  return (
    <FormControlLabel
      className={className}
      control={<MuiCheckbox id={id} {...props} />}
      label={label}
      sx={{
        ml: 0,
        "& .MuiFormControlLabel-label": {
          fontSize: 14,
          color: "#334155",
        },
      }}
    />
  );
}
