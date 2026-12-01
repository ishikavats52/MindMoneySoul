"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Smartphone,
  Mail,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { OtpPinInput } from "@/components/auth/OtpPinInput";

interface CustomerAuthFormProps {
  mode: "sign-in" | "sign-up";
  initialIdentifier?: string;
  initialChannel?: "PHONE" | "EMAIL";
}

export function CustomerAuthForm({
  mode,
  initialIdentifier = "",
  initialChannel = "PHONE",
}: CustomerAuthFormProps) {
  const router = useRouter();
  const [step, setStep] = React.useState<"DETAILS" | "OTP">("DETAILS");
  const [channel, setChannel] = React.useState<"PHONE" | "EMAIL">(initialChannel);
  const [identifier, setIdentifier] = React.useState(initialIdentifier);
  const [name, setName] = React.useState("");

  // Consents for sign-up
  const [ageConfirmed, setAgeConfirmed] = React.useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = React.useState(false);
  const [acceptedTerms, setAcceptedTerms] = React.useState(false);
  const [acceptedNonEmergency, setAcceptedNonEmergency] = React.useState(false);

  // OTP state
  const [otpCode, setOtpCode] = React.useState("");
  const [devOtpPreview, setDevOtpPreview] = React.useState<string | null>(null);
  const [countdown, setCountdown] = React.useState(0);

  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    if (mode === "sign-up") {
      if (name.trim().length < 2) {
        setError("Please enter your preferred name.");
        return;
      }
      if (!ageConfirmed || !acceptedPrivacy || !acceptedTerms || !acceptedNonEmergency) {
        setError(
          "Please confirm age eligibility (18+) and accept the privacy, terms, and non-emergency notices."
        );
        return;
      }
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/customer/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          purpose: mode === "sign-up" ? "SIGN_UP" : "SIGN_IN",
          identifier,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Unable to send verification code.");
        return;
      }

      setIdentifier(data.identifier);
      setDevOtpPreview(data.devOtpPreview || null);
      setCountdown(45);
      setStep("OTP");
    } catch {
      setError("Network error while requesting OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (otpCode.length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/customer/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          purpose: mode === "sign-up" ? "SIGN_UP" : "SIGN_IN",
          identifier,
          code: otpCode,
          ...(mode === "sign-up"
            ? {
                name,
                ageConfirmed,
                acceptedPrivacy,
                acceptedTerms,
                acceptedNonEmergency,
              }
            : {}),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Verification failed.");
        return;
      }

      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      setError("Network error while verifying OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3 py-1 rounded-full">
            {mode === "sign-up" ? "OTP Registration" : "OTP Sign In"}
          </span>
          <span className="text-xs text-muted-text">
            {step === "DETAILS" ? "Step 1 of 2" : "Step 2 of 2"}
          </span>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl text-deep-forest pt-2">
          {step === "OTP"
            ? "Enter your 6-digit verification code"
            : mode === "sign-up"
            ? "Create your private client space"
            : "Welcome back to your sanctuary"}
        </h2>
        <p className="text-xs sm:text-sm text-muted-text">
          {step === "OTP"
            ? `We sent a one-time code to ${identifier}. It expires in 10 minutes.`
            : mode === "sign-up"
            ? "Verify via Indian mobile number or email — no password required."
            : "Sign in securely using your registered mobile number or email."}
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-status-danger flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {step === "DETAILS" ? (
        <form onSubmit={handleRequestOtp} className="space-y-5">
          {/* Channel Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-soft-sage border border-border-subtle">
            <button
              type="button"
              onClick={() => {
                setChannel("PHONE");
                setIdentifier("");
                setError(null);
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                channel === "PHONE"
                  ? "bg-white text-deep-forest shadow-soft-xs"
                  : "text-muted-text hover:text-ink"
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Mobile OTP (+91)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setChannel("EMAIL");
                setIdentifier("");
                setError(null);
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                channel === "EMAIL"
                  ? "bg-white text-deep-forest shadow-soft-xs"
                  : "text-muted-text hover:text-ink"
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Email OTP</span>
            </button>
          </div>

          {mode === "sign-up" && (
            <Input
              label="What should we call you?"
              placeholder="Preferred name or initials"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              helperText="Your identity stays discreet; share only what feels comfortable."
            />
          )}

          {channel === "PHONE" ? (
            <Input
              label="Indian Mobile Number"
              type="tel"
              placeholder="98765 43210"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              startIcon={<span className="text-xs font-bold text-deep-forest">+91</span>}
              required
              helperText="10-digit mobile number used only for OTP & session reminders."
            />
          ) : (
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              startIcon={<Mail className="w-4 h-4" />}
              required
            />
          )}

          {mode === "sign-up" && (
            <div className="p-4 rounded-2xl bg-soft-sage/50 border border-border-subtle space-y-3 text-xs text-ink/85">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                  className="mt-0.5 rounded accent-deep-forest w-4 h-4"
                />
                <span>
                  I confirm that I am <strong>18 years of age or older</strong>.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedPrivacy && acceptedTerms}
                  onChange={(e) => {
                    setAcceptedPrivacy(e.target.checked);
                    setAcceptedTerms(e.target.checked);
                  }}
                  className="mt-0.5 rounded accent-deep-forest w-4 h-4"
                />
                <span>
                  I agree to the{" "}
                  <Link href="/privacy" className="underline text-deep-forest font-semibold">
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link href="/terms" className="underline text-deep-forest font-semibold">
                    Terms of Intermediary Service
                  </Link>
                  .
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedNonEmergency}
                  onChange={(e) => setAcceptedNonEmergency(e.target.checked)}
                  className="mt-0.5 rounded accent-deep-forest w-4 h-4"
                />
                <span>
                  I understand MindMoneySoul is an appointment platform,{" "}
                  <strong>not an emergency crisis response service</strong>.
                </span>
              </label>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full rounded-2xl gap-2"
          >
            <span>Send 6-Digit OTP</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-6">
          {/* Local Dev OTP Preview Banner (never present in production) */}
          {devOtpPreview && (
            <div className="p-3.5 rounded-2xl bg-pale-sage border border-deep-forest/20 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-deep-forest">
                <Sparkles className="w-4 h-4 text-status-success shrink-0" />
                <span>
                  <strong>Dev OTP Preview:</strong>{" "}
                  <code className="font-mono font-bold text-sm bg-white px-2 py-0.5 rounded border border-border-subtle">
                    {devOtpPreview}
                  </code>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOtpCode(devOtpPreview)}
                className="px-3 py-1 rounded-full bg-deep-forest text-warm-ivory text-[11px] font-semibold hover:bg-deep-forest-dark transition-colors"
              >
                Auto-fill
              </button>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink/75">
              Verification Code
            </label>
            <OtpPinInput
              value={otpCode}
              onChange={setOtpCode}
              disabled={isLoading}
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setStep("DETAILS");
                setOtpCode("");
                setError(null);
              }}
              className="text-muted-text hover:text-deep-forest underline underline-offset-2"
            >
              Change {channel === "PHONE" ? "number" : "email"}
            </button>

            <button
              type="button"
              disabled={countdown > 0 || isLoading}
              onClick={() => handleRequestOtp()}
              className="inline-flex items-center gap-1.5 font-semibold text-deep-forest disabled:text-muted-text disabled:cursor-not-allowed"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
            </button>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full rounded-2xl gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {mode === "sign-up" ? "Verify & Create Account" : "Verify & Sign In"}
            </span>
          </Button>
        </form>
      )}

      {/* Footer Switch Link */}
      <div className="pt-5 border-t border-border-subtle/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-text">
        {mode === "sign-up" ? (
          <span>
            Already have a client account?{" "}
            <Link href="/auth/sign-in" className="font-semibold text-deep-forest underline">
              Sign in with OTP
            </Link>
          </span>
        ) : (
          <span>
            New to MindMoneySoul?{" "}
            <Link href="/auth/sign-up" className="font-semibold text-deep-forest underline">
              Create an account
            </Link>
          </span>
        )}

        <span className="inline-flex items-center gap-1 text-[11px]">
          <ShieldCheck className="w-3.5 h-3.5 text-status-success" />
          Encrypted Session
        </span>
      </div>
    </div>
  );
}
