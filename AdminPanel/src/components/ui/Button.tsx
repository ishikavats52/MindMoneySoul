"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "terracotta";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading = false, children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-deep-forest disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.98]";

    const variantStyles = {
      primary: "bg-deep-forest text-warm-ivory hover:bg-deep-forest-dark shadow-soft-sm",
      secondary: "bg-pale-sage text-deep-forest hover:bg-sage/30 border border-border-subtle",
      outline: "border border-deep-forest/30 bg-transparent text-deep-forest hover:bg-deep-forest/5",
      ghost: "bg-transparent text-deep-forest hover:bg-pale-sage/60",
      terracotta: "bg-terracotta text-white hover:bg-terracotta-dark shadow-soft-sm",
    };

    const sizeStyles = {
      sm: "h-9 px-3.5 text-xs rounded-xl",
      md: "h-11 px-5 text-sm rounded-2xl",
      lg: "h-12 px-6 text-sm rounded-2xl font-semibold",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
