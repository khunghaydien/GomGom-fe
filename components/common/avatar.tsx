import { initials } from "@/lib/format";
import { cn } from "@/lib/cn";

export function Avatar({
  name,
  src,
  size = "md",
}: {
  name?: string | null;
  src?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const sizes = {
    xs: "h-5 w-5 text-[10px]",
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-base",
  };

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name ?? "avatar"}
        className={cn("rounded-full object-cover", sizes[size])}
      />
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-teal-700 font-semibold text-white",
        sizes[size],
      )}
    >
      {initials(name)}
    </span>
  );
}
