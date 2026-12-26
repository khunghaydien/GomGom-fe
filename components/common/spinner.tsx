export function Spinner({ label = "Đang tải..." }: { label?: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-teal-700 border-r-transparent" />
      {label}
    </div>
  );
}
