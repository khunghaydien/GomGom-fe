"use client";

import MuiButton from "@mui/material/Button";
import type { ButtonProps as MuiButtonProps } from "@mui/material/Button";
import type { ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg";

const variantMap: Record<
  ButtonVariant,
  Pick<MuiButtonProps, "variant" | "color">
> = {
  primary: { variant: "contained", color: "primary" },
  secondary: { variant: "contained", color: "secondary" },
  ghost: { variant: "text", color: "inherit" },
  danger: { variant: "contained", color: "error" },
  outline: { variant: "outlined", color: "inherit" },
};

const sizeMap: Record<ButtonSize, MuiButtonProps["size"]> = {
  sm: "small",
  md: "medium",
  lg: "large",
};

export type ButtonProps = Omit<MuiButtonProps, "variant" | "color" | "size"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  loading,
  icon,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <MuiButton
      {...variantMap[variant]}
      size={sizeMap[size]}
      loading={loading}
      disabled={disabled || loading}
      startIcon={loading ? undefined : icon}
      {...props}
    >
      {children}
    </MuiButton>
  );
}
