"use client";

import { Input } from "./input";

export function SearchInput({
  value,
  onChange,
  placeholder = "Tìm kiếm...",
  className,
  variant,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  variant?: "outlined" | "filled";
}) {
  return (
    <Input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className={className}
      variant={variant}
    />
  );
}
