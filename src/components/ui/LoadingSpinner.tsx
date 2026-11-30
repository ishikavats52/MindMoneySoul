import { cn } from "@/lib/utils";

export function LoadingSpinner({
  size = "md",
  className,
  label = "Loading...",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}) {
  const sizeMap = {
    sm: "w-5 h-5 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 gap-3">
      <div
        className={cn(
          "rounded-full border-pale-sage border-t-deep-forest animate-spin",
          sizeMap[size],
          className
        )}
        role="status"
        aria-label={label}
      />
      {label && <p className="text-xs text-muted-text font-medium">{label}</p>}
    </div>
  );
}
