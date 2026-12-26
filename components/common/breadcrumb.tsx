"use client";

import MuiBreadcrumbs from "@mui/material/Breadcrumbs";
import MuiLink from "@mui/material/Link";
import NextLink from "next/link";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <MuiBreadcrumbs
      aria-label="breadcrumb"
      separator="/"
      sx={{
        mb: 2,
        fontSize: 14,
        "& .MuiBreadcrumbs-separator": { color: "#94a3b8", mx: 1 },
      }}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        if (!item.href || isLast) {
          return (
            <span
              key={`${item.label}-${index}`}
              className="font-medium text-slate-700 dark:text-slate-200"
            >
              {item.label}
            </span>
          );
        }

        return (
          <MuiLink
            key={`${item.label}-${index}`}
            component={NextLink}
            href={item.href}
            underline="hover"
            sx={{ color: "#0f766e", fontWeight: 500 }}
          >
            {item.label}
          </MuiLink>
        );
      })}
    </MuiBreadcrumbs>
  );
}
