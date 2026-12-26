import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const tones = {
  slate: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  teal: "bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200",
  amber: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  rose: "bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
  emerald: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  indigo: "bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
};

export function Badge({
  children,
  tone = "slate",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-2 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
