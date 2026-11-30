import * as React from "react";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";
import { Button } from "./Button";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon = <Sparkles className="w-8 h-8 text-sage" />,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-3xl bg-soft-sage/40 border border-dashed border-border-subtle max-w-md mx-auto",
        className
      )}
    >
      <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-soft-sm mb-4 border border-border-subtle/80">
        {icon}
      </div>
      <h4 className="font-serif text-xl text-deep-forest tracking-tight">
        {title}
      </h4>
      <p className="text-sm text-muted-text mt-1.5 leading-relaxed max-w-xs">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
