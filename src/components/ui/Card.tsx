import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "soft-sage" | "pale-sage" | "outline" | "terracotta";
  hoverEffect?: boolean;
}

export function Card({
  className,
  variant = "default",
  hoverEffect = false,
  children,
  ...props
}: CardProps) {
  const variantStyles = {
    default: "bg-white border-border-subtle shadow-soft-sm",
    "soft-sage": "bg-soft-sage border-border-subtle/80 shadow-soft-xs",
    "pale-sage": "bg-pale-sage/70 border-border-soft/60 shadow-soft-xs",
    outline: "bg-transparent border-border-subtle",
    terracotta: "bg-terracotta-light/60 border-terracotta/20",
  };

  return (
    <div
      className={cn(
        "rounded-3xl border transition-all duration-200 overflow-hidden text-ink",
        variantStyles[variant],
        hoverEffect && "hover:shadow-soft-md hover:-translate-y-0.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 pt-6 pb-3 space-y-1.5", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "font-serif text-xl sm:text-2xl text-deep-forest tracking-tight font-normal leading-snug",
        className
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-muted-text leading-relaxed", className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-4", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("px-6 pt-2 pb-6 flex items-center justify-between", className)}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Organic Framing Container
 * Inspired directly by the user-provided reference design aesthetic
 */
export function OrganicContainer({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative rounded-[2rem] sm:rounded-[2.75rem] bg-[#F4F7F4] border border-[#E2EBE2] p-6 sm:p-10 lg:p-12 overflow-hidden shadow-soft-lg",
        className
      )}
      {...props}
    >
      {/* Subtle organic light gradient curves in the backdrop */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-pale-sage/40 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-soft-sand/30 blur-3xl pointer-events-none" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * Floating Statistic / Trust Badge Card
 * Matching the "85%" and "99%" cards floating in the reference hero design
 */
export function FloatingStatBadge({
  percentage,
  label,
  avatars,
  className,
}: {
  percentage: string;
  label: string;
  avatars?: string[];
  className?: string;
  position?: "top-right" | "bottom-left" | "default";
}) {
  return (
    <div
      className={cn(
        "bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-floating-badge border border-white/80 max-w-[210px] transition-transform duration-300 hover:scale-105",
        className
      )}
    >
      <div className="text-2xl sm:text-3xl font-serif font-bold text-deep-forest tracking-tight">
        {percentage}
      </div>
      <p className="text-xs text-muted-text mt-1 leading-snug font-medium">
        {label}
      </p>

      {avatars && avatars.length > 0 && (
        <div className="flex items-center -space-x-2 mt-3 pt-2 border-t border-border-subtle/50">
          {avatars.map((url, i) => (
            <div
              key={i}
              className="relative w-6 h-6 rounded-full overflow-hidden border-2 border-white shadow-soft-xs"
            >
              <Image
                src={url}
                alt={`User ${i + 1}`}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          ))}
          <span className="text-[10px] font-semibold text-deep-forest pl-3">
            Verified
          </span>
        </div>
      )}
    </div>
  );
}
