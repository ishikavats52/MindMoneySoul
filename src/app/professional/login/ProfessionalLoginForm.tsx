"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";

import { AuthSanctuaryShell } from "@/components/auth/AuthSanctuaryShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function ProfessionalLoginForm({ isDev }: { isDev: boolean }) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/professional/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        return;
      }
      router.push(data.redirectTo || "/professional/application-status");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthSanctuaryShell
      portal="professional"
      mode="sign-in"
      headline="Welcome back to your practice space."
      subheadline="Sign in to track your verification approval status, manage appointments, or update your clinical availability."
    >
      <div className="space-y-6">
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3 py-1 rounded-full">
            Practitioner Sign In
          </span>
          <h2 className="font-serif text-3xl text-deep-forest pt-2">
            Access your practitioner portal
          </h2>
          <p className="text-xs sm:text-sm text-muted-text">
            Approved practitioners enter the Practice Dashboard; applicants in review see live verification updates.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-status-danger flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {isDev && (
          <div className="p-3.5 rounded-2xl bg-soft-sage border border-border-subtle text-[11px] text-muted-text space-y-1">
            <strong className="text-deep-forest block">Dev Sample Accounts (Password: Therapist@2026):</strong>
            <div>Approved: <code>ananya.sen@example.com</code> &bull; Pending Review: <code>meera.krishnan@example.com</code></div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Registered Email Address"
            type="email"
            placeholder="doctor@clinic.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            startIcon={<Mail className="w-4 h-4" />}
            required
          />

          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              startIcon={<Lock className="w-4 h-4" />}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
              className="absolute right-3.5 top-8 text-muted-text hover:text-deep-forest"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full rounded-2xl gap-2"
          >
            <span>Sign In to Portal</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="pt-5 border-t border-border-subtle/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-text">
          <span>
            New practitioner?{" "}
            <Link href="/professional/register" className="font-semibold text-deep-forest underline">
              Apply for verification
            </Link>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-status-success" />
            Role-Protected Portal
          </span>
        </div>
      </div>
    </AuthSanctuaryShell>
  );
}
