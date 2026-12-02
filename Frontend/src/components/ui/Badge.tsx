import * as React from "react";
import { cn } from "@/lib/utils";
import { ShieldCheck, Video, Phone, Building, Home, Clock } from "lucide-react";
import { ConsultationMode, VerificationStatus } from "@/types";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "sage" | "terracotta" | "outline";
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "default",
  size = "md",
  children,
  ...props
}: BadgeProps) {
  const variantStyles = {
    default: "bg-pale-sage text-deep-forest border-transparent",
    success: "bg-emerald-50 text-status-success border-emerald-200/60",
    warning: "bg-amber-50 text-status-warning border-amber-200/60",
    sage: "bg-soft-sage text-deep-forest border-border-subtle",
    terracotta: "bg-terracotta-light text-terracotta-dark border-terracotta/20",
    outline: "bg-transparent text-ink border-border-subtle",
  };

  const sizeStyles = {
    sm: "px-2.5 py-0.5 text-[11px]",
    md: "px-3.5 py-1 text-xs",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full border transition-colors",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

/**
 * Verified Credential Badge (Non-Fabricated, Data-Driven)
 */
export function VerificationBadge({
  status,
  isRci = false,
  rciNumber,
}: {
  status: VerificationStatus;
  isRci?: boolean;
  rciNumber?: string;
}) {
  if (status === "APPROVED") {
    return (
      <span
        title={isRci ? `RCI Registered: ${rciNumber || "Verified"}` : "Identity & Credentials Verified"}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-status-success border border-emerald-200/80 shadow-soft-xs"
      >
        <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-status-success" />
        {isRci ? "RCI Licensed Psychologist" : "Verified Professional"}
      </span>
    );
  }

  if (status === "UNDER_REVIEW") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-status-warning border border-amber-200/80">
        <Clock className="w-3.5 h-3.5 shrink-0 text-status-warning" />
        Verification in Review
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-600 border border-stone-200">
      Unverified Profile
    </span>
  );
}

/**
 * Consultation Mode Badge
 */
export function ModeBadge({ mode }: { mode: ConsultationMode }) {
  const configs: Record<ConsultationMode, { label: string; icon: React.ReactNode; color: string }> = {
    ONLINE_VIDEO: {
      label: "Online Video",
      icon: <Video className="w-3 h-3" />,
      color: "bg-blue-50 text-blue-700 border-blue-200/60",
    },
    CALL: {
      label: "Audio / On-Call",
      icon: <Phone className="w-3 h-3" />,
      color: "bg-teal-50 text-teal-700 border-teal-200/60",
    },
    IN_OFFICE: {
      label: "In-Clinic",
      icon: <Building className="w-3 h-3" />,
      color: "bg-stone-50 text-stone-700 border-stone-200/80",
    },
    DOORSTEP: {
      label: "Doorstep Visit",
      icon: <Home className="w-3 h-3" />,
      color: "bg-amber-50 text-amber-800 border-amber-200/60",
    },
  };

  const current = configs[mode] || configs.ONLINE_VIDEO;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border",
        current.color
      )}
    >
      {current.icon}
      {current.label}
    </span>
  );
}
