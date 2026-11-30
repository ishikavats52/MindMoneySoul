"use client";

import * as React from "react";
import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      <EmergencyBanner />
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-deep-forest hover:text-[#3F6355]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Home</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-12 border border-border-subtle shadow-soft-xs space-y-8">
          <div className="space-y-3 pb-6 border-b border-border-subtle/80">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Data Governance & Ethics
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-xs text-muted-text">
              Last Updated: 30 November 2026 &bull; Compliant with Digital Personal Data Protection (DPDP) Act, 2023 & IT Act, 2000
            </p>
          </div>

          <div className="space-y-6 text-sm text-ink/80 leading-relaxed">
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/60 space-y-2">
              <h4 className="font-serif text-base text-deep-forest font-semibold flex items-center gap-2">
                <Lock className="w-4 h-4 text-status-success" />
                Our Foundational Privacy Promise
              </h4>
              <p className="text-xs text-stone-700 leading-relaxed">
                MindMoneySoul operates under a strict principle of therapeutic sanctity.
                <strong> We do NOT record, transcribe, listen to, or store your therapy sessions. </strong>
                What you discuss with your psychologist or counsellor remains strictly between you and your licensed professional.
              </p>
            </div>

            <section className="space-y-2">
              <h3 className="font-serif text-xl text-deep-forest">
                1. Data Minimization Principles
              </h3>
              <p>
                We collect only the absolute minimum data required to facilitate appointments and verify professional credentials:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs text-muted-text">
                <li><strong>Account Basics:</strong> Name, mobile number/email address for OTP authentication and session confirmation notifications.</li>
                <li><strong>Intake Preferences:</strong> Non-clinical preferences such as preferred languages, consultation modes (online/on-call/in-person), and broad concern topics.</li>
                <li><strong>Payment Transaction Records:</strong> Order IDs, amounts, and settlement status managed via PCI-DSS certified payment gateways (we never store card credentials).</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-serif text-xl text-deep-forest">
                2. Professional Credential Security
              </h3>
              <p>
                All identity documents and clinical certificates submitted by psychologists during onboarding are stored in encrypted private object storage. They are accessible only to authorized Platform Verification Administrators and are never indexed or exposed to public web scrapers.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-serif text-xl text-deep-forest">
                3. Confidentiality Under Indian Law
              </h3>
              <p>
                All verified clinical psychologists on our platform adhere to statutory confidentiality under the <em>Mental Healthcare Act, 2017</em> and ethics rules of the Rehabilitation Council of India (RCI). Information shared during a consultation is protected from third-party disclosure, except where mandated by law to prevent imminent physical harm to self or others.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-serif text-xl text-deep-forest">
                4. Your Rights Under DPDP Act 2023
              </h3>
              <p>
                You retain full rights over your data, including the right to access summaries of your data, the right to correction, and the right to permanent account deletion. Requests can be submitted directly to our Grievance Officer at <code>privacy@mindmoneysoul.com</code>.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
