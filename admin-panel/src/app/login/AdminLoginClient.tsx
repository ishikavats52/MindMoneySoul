"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Copy,
  Check,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function AdminLoginClient({ isDev, webUrl }: { isDev: boolean; webUrl: string }) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = React.useState(false);

  const copyShareUrl = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid administrator credentials.");
        return;
      }
      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      setError("Network error authenticating administrator.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#182E28] text-warm-ivory flex flex-col justify-between p-4 sm:p-8">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-sage font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>MindMoneySoul Standalone Admin Portal</span>
        </div>

        <button
          type="button"
          onClick={copyShareUrl}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-warm-ivory transition-colors"
        >
          {copiedUrl ? <Check className="w-3.5 h-3.5 text-sage" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedUrl ? "Portal URL Copied" : "Share Admin URL"}</span>
        </button>
      </div>

      <div className="max-w-md w-full mx-auto my-10 bg-warm-ivory text-ink rounded-[2.25rem] p-8 sm:p-10 shadow-soft-xl border border-white/20 space-y-6">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-deep-forest text-sage flex items-center justify-center mx-auto shadow-soft-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-3xl text-deep-forest pt-1">
            Administrator Portal
          </h1>
          <p className="text-xs text-muted-text">
            Dedicated compliance interface for reviewing psychologist credentials and approving directory listings.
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
            <strong className="text-deep-forest block">Local Seeded Admin:</strong>
            <div>Email: <code>admin@mindmoneysoul.in</code></div>
            <div>Password: <code>Admin@MindMoneySoul2026</code></div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Admin Email"
            type="email"
            placeholder="admin@mindmoneysoul.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            startIcon={<Mail className="w-4 h-4" />}
            required
          />

          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter administrator password"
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

          <Button type="submit" variant="primary" size="lg" isLoading={isLoading} className="w-full rounded-2xl gap-2">
            <span>Enter Verification Portal</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="pt-4 border-t border-border-subtle text-center text-xs text-muted-text">
          <a href={webUrl} className="hover:text-deep-forest underline">
            Go to MindMoneySoul Public Web
          </a>
        </div>
      </div>

      <div className="text-center text-[11px] text-stone-400">
        All privileged actions inside this standalone portal are recorded in an immutable audit log.
      </div>
    </div>
  );
}
