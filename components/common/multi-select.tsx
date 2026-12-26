"use client";

import Checkbox from "@mui/material/Checkbox";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import type { SelectOption } from "./select";

export type MultiSelectProps = {
  value: string[];
  options: SelectOption[];
  disabled?: boolean;
  disabledValues?: string[];
  placeholder?: string;
  className?: string;
  onChange?: (value: string[]) => void;
};

export function MultiSelect({
  value,
  options,
  disabled,
  disabledValues = [],
  placeholder = "Chọn",
  className,
  onChange,
}: MultiSelectProps) {
  return (
    <TextField
      select
      fullWidth
      size="small"
      variant="outlined"
      className={className}
      disabled={disabled}
      value={value}
      onChange={(event) => {
        const next = event.target.value;
        onChange?.(typeof next === "string" ? next.split(",") : next);
      }}
      slotProps={{
        select: {
          multiple: true,
          displayEmpty: true,
          renderValue: (selected) => {
            const ids = selected as string[];
            if (!ids.length) return placeholder;
            return options
              .filter((option) => ids.includes(option.value))
              .map((option) => option.label)
              .join(", ");
          },
        },
      }}
    >
      {options.map((option) => {
        const locked = disabledValues.includes(option.value);
        return (
          <MenuItem
            key={option.value}
            value={option.value}
            disabled={locked}
          >
            <Checkbox checked={value.includes(option.value) || locked} />
            {option.label}
          </MenuItem>
        );
      })}
    </TextField>
  );
}
