"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  className,
  size = "md",
}: ModalProps) {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeStyles = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-deep-forest/40 backdrop-blur-sm transition-opacity"
      />

      {/* Modal Card */}
      <div
        className={cn(
          "relative w-full bg-white rounded-3xl p-6 sm:p-8 shadow-soft-xl border border-border-subtle z-10 my-8",
          "transform transition-all",
          sizeStyles[size],
          className
        )}
      >
        <div className="flex items-start justify-between pb-4 border-b border-border-subtle/80">
          <div>
            {title && (
              <h2 className="font-serif text-2xl text-deep-forest tracking-tight">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-sm text-muted-text mt-1">{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-full text-muted-text hover:text-deep-forest hover:bg-soft-sage transition-colors ml-4"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="pt-5">{children}</div>
      </div>
    </div>
  );
}
