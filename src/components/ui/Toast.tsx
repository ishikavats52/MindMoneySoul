"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export interface ToastProps {
  id?: string;
  type?: "success" | "info" | "warning" | "error";
  title: string;
  message?: string;
  duration?: number;
  onClose?: () => void;
  className?: string;
}

export function Toast({
  type = "info",
  title,
  message,
  onClose,
  className,
}: ToastProps) {
  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-status-success shrink-0" />,
    info: <Info className="w-5 h-5 text-status-info shrink-0" />,
    warning: <AlertCircle className="w-5 h-5 text-status-warning shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-status-danger shrink-0" />,
  };

  const borderAccents = {
    success: "border-l-4 border-l-status-success bg-white",
    info: "border-l-4 border-l-status-info bg-white",
    warning: "border-l-4 border-l-status-warning bg-white",
    error: "border-l-4 border-l-status-danger bg-white",
  };

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 p-4 rounded-2xl shadow-soft-lg border border-border-subtle max-w-sm transition-all animate-in slide-in-from-top-2",
        borderAccents[type],
        className
      )}
    >
      <div className="mt-0.5">{icons[type]}</div>
      <div className="flex-1 pr-2">
        <h4 className="text-sm font-semibold text-deep-forest">{title}</h4>
        {message && <p className="text-xs text-muted-text mt-0.5">{message}</p>}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Dismiss notification"
          className="text-muted-text hover:text-ink p-1 rounded-lg"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
