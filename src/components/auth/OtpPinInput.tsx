"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface OtpPinInputProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  error?: string;
}

export function OtpPinInput({
  value,
  onChange,
  disabled = false,
  error,
}: OtpPinInputProps) {
  const inputRefs = React.useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  const updateAt = (index: number, char: string) => {
    const clean = char.replace(/\D/g, "");
    if (!clean) {
      const next = digits.map((d, i) => (i === index ? "" : d)).join("");
      onChange(next);
      return;
    }

    // Handle multi-character paste
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6);
      onChange(pasted);
      const focusIdx = Math.min(pasted.length, 5);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const nextArr = [...digits];
    nextArr[index] = clean;
    onChange(nextArr.join(""));

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted) {
      onChange(pasted);
      const focusIdx = Math.min(pasted.length - 1, 5);
      if (focusIdx >= 0) inputRefs.current[focusIdx]?.focus();
    }
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-6 gap-2 sm:gap-3">
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={idx === 0 ? "one-time-code" : "off"}
            maxLength={6}
            disabled={disabled}
            value={digit}
            aria-label={`OTP digit ${idx + 1}`}
            onChange={(e) => updateAt(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            className={cn(
              "h-13 sm:h-14 w-full text-center font-serif text-2xl font-bold rounded-2xl border bg-soft-sage/40 text-deep-forest transition-all",
              "focus:outline-none focus:bg-white focus:border-deep-forest focus:ring-2 focus:ring-deep-forest/15",
              digit && "bg-white border-deep-forest/40 shadow-soft-xs",
              error && "border-status-danger focus:border-status-danger"
            )}
          />
        ))}
      </div>
      {error && (
        <p className="text-xs text-status-danger font-medium">{error}</p>
      )}
    </div>
  );
}
