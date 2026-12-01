"use client";

import * as React from "react";
import Link from "next/link";
import {
  Sparkles,
  Lock,
  ShieldCheck,
  PhoneCall,
  ArrowLeft,
  HeartHandshake,
  Stethoscope,
} from "lucide-react";

interface AuthSanctuaryShellProps {
  portal: "customer" | "professional";
  mode: "sign-in" | "sign-up";
  headline: string;
  subheadline: string;
  children: React.ReactNode;
}

export function AuthSanctuaryShell({
  portal,
  mode,
  headline,
  subheadline,
  children,
}: AuthSanctuaryShellProps) {
  return (
    <div className="min-h-screen bg-warm-ivory text-ink flex flex-col">
      {/* Subtle Top Strip */}
      <div className="w-full px-4 sm:px-8 py-4 flex items-center justify-between border-b border-border-subtle/60 bg-warm-ivory/90 backdrop-blur-sm sticky top-0 z-30">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-deep-forest hover:text-[#3F6355] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to MindMoneySoul</span>
        </Link>

        {/* Role Switcher Pill (Customer <-> Psychologist) */}
        <div className="inline-flex items-center p-1 rounded-full bg-soft-sage border border-border-subtle text-xs">
          <Link
            href={mode === "sign-up" ? "/auth/sign-up" : "/auth/sign-in"}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold transition-all ${
              portal === "customer"
                ? "bg-deep-forest text-warm-ivory shadow-soft-xs"
                : "text-muted-text hover:text-deep-forest"
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Client</span>
          </Link>
          <Link
            href={mode === "sign-up" ? "/professional/register" : "/professional/login"}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold transition-all ${
              portal === "professional"
                ? "bg-deep-forest text-warm-ivory shadow-soft-xs"
                : "text-muted-text hover:text-deep-forest"
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Psychologist</span>
          </Link>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left Calm Sanctuary Panel */}
        <aside className="lg:col-span-5 relative rounded-[2.25rem] bg-[#EAF0EB] border border-border-soft p-8 sm:p-10 flex flex-col justify-between overflow-hidden shadow-soft-sm">
          {/* Organic Ambient Blurs */}
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/60 blur-3xl pointer-events-none animate-calm-float" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-soft-sand/60 blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-2.5 text-deep-forest">
              <div className="w-10 h-10 rounded-2xl bg-deep-forest text-warm-ivory flex items-center justify-center shadow-soft-sm">
                <Sparkles className="w-5 h-5 text-sage" />
              </div>
              <div>
                <div className="font-serif text-xl font-bold tracking-tight">
                  MindMoneySoul
                </div>
                <div className="text-[10px] uppercase tracking-widest text-muted-text font-semibold">
                  {portal === "customer"
                    ? "Private Client Sanctuary"
                    : "Practitioner Credentialing"}
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <h1 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight leading-[1.2]">
                {headline}
              </h1>
              <p className="text-sm text-muted-text leading-relaxed">
                {subheadline}
              </p>
            </div>

            {/* Grounded Trust Cues */}
            <div className="space-y-3 pt-4">
              {portal === "customer" ? (
                <>
                  <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-sm border border-white flex items-start gap-3 text-xs">
                    <Lock className="w-4 h-4 text-deep-forest shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-deep-forest block">
                        Discreet OTP Access
                      </strong>
                      <span className="text-muted-text">
                        No complicated passwords to remember. Sign in safely via mobile or email verification.
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-sm border border-white flex items-start gap-3 text-xs">
                    <ShieldCheck className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-deep-forest block">
                        Zero Diagnosis, Full Control
                      </strong>
                      <span className="text-muted-text">
                        Your preferences only filter verified psychologists — never used for medical labelling.
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-sm border border-white flex items-start gap-3 text-xs">
                    <ShieldCheck className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-deep-forest block">
                        Admin-Verified Listing Gate
                      </strong>
                      <span className="text-muted-text">
                        Every practitioner application is reviewed by our compliance team before becoming publicly bookable.
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-sm border border-white flex items-start gap-3 text-xs">
                    <Lock className="w-4 h-4 text-deep-forest shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-deep-forest block">
                        Encrypted Credential Vault
                      </strong>
                      <span className="text-muted-text">
                        Uploaded RCI certificates and degree scans stay strictly private — never exposed as public URLs.
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Crisis Reassurance Footer inside Sanctuary Panel */}
          <div className="relative z-10 mt-8 pt-6 border-t border-deep-forest/10 flex items-center justify-between gap-3 text-xs text-muted-text">
            <span>Not an emergency service.</span>
            <a
              href="tel:14416"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-terracotta-dark font-semibold border border-terracotta/30 hover:bg-terracotta-light transition-colors"
            >
              <PhoneCall className="w-3 h-3" />
              <span>Tele-MANAS 14416</span>
            </a>
          </div>
        </aside>

        {/* Right Interactive Form Column */}
        <section className="lg:col-span-7 flex flex-col justify-center">
          <div className="bg-white rounded-[2.25rem] border border-border-subtle shadow-soft-md p-6 sm:p-10">
            {children}
          </div>
        </section>
      </div>
    </div>
  );
}
