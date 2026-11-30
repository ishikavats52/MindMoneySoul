import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-2xl bg-border-subtle/80",
        className
      )}
      {...props}
    />
  );
}

export function TherapistCardSkeleton() {
  return (
    <div className="rounded-3xl border border-border-subtle p-6 bg-white space-y-4">
      <div className="flex items-center gap-4">
        <Skeleton className="w-16 h-16 rounded-full" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-3/4 rounded-lg" />
          <Skeleton className="h-4 w-1/2 rounded-lg" />
        </div>
      </div>
      <Skeleton className="h-4 w-full rounded-lg" />
      <Skeleton className="h-4 w-5/6 rounded-lg" />
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <div className="flex justify-between items-center pt-4 border-t border-border-subtle/50">
        <Skeleton className="h-5 w-24 rounded-lg" />
        <Skeleton className="h-9 w-28 rounded-xl" />
      </div>
    </div>
  );
}
