"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "terracotta"
    | "pill-action";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
  avatarSrc?: string;
  avatarAlt?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      avatarSrc,
      avatarAlt = "Avatar",
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-forest focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer active:scale-[0.98]";

    const variantStyles = {
      primary:
        "bg-deep-forest text-warm-ivory hover:bg-deep-forest-dark shadow-soft-sm hover:shadow-soft-md",
      secondary:
        "bg-pale-sage text-deep-forest hover:bg-sage-light/60 border border-border-subtle",
      outline:
        "border border-deep-forest/30 bg-transparent text-deep-forest hover:bg-deep-forest/5 hover:border-deep-forest",
      ghost:
        "bg-transparent text-deep-forest hover:bg-pale-sage/60",
      terracotta:
        "bg-terracotta text-white hover:bg-terracotta-dark shadow-soft-sm hover:shadow-soft-md",
      "pill-action":
        "bg-deep-forest text-warm-ivory rounded-full pl-2 pr-6 py-2 hover:bg-deep-forest-dark shadow-soft-md hover:shadow-soft-lg gap-3",
    };

    const sizeStyles = {
      sm: "h-9 px-3.5 text-xs rounded-xl",
      md: "h-11 px-5 text-sm rounded-2xl",
      lg: "h-13 px-7 text-base rounded-2xl font-semibold",
      icon: "h-10 w-10 rounded-xl",
    };

    // If it's the signature pill-action button with avatar as seen in design reference:
    if (variant === "pill-action") {
      return (
        <button
          ref={ref}
          disabled={disabled || isLoading}
          className={cn(baseStyles, variantStyles["pill-action"], className)}
          {...props}
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-warm-ivory" />
          ) : avatarSrc ? (
            <div className="relative w-8 h-8 rounded-full overflow-hidden border border-white/40 shrink-0">
              <Image
                src={avatarSrc}
                alt={avatarAlt}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          ) : null}
          <span className="flex items-center gap-2 font-medium tracking-wide">
            {children}
          </span>
        </button>
      );
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          baseStyles,
          variantStyles[variant],
          size !== "icon" && sizeStyles[size],
          size === "icon" && sizeStyles.icon,
          className
        )}
        {...props}
      >
        {isLoading && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-current" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
