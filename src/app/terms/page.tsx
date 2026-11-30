"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";

export default function TermsOfServicePage() {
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
              Legal Agreement
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Terms of Intermediary Service
            </h1>
            <p className="text-xs text-muted-text">
              Last Updated: 30 November 2026 &bull; MindMoneySoul Technologies Pvt. Ltd.
            </p>
          </div>

          <div className="space-y-6 text-sm text-ink/80 leading-relaxed">
            <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/60 space-y-1.5 text-xs text-amber-900">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 text-amber-800" />
                <span>Statutory Intermediary Notice (IT Act, 2000)</span>
              </div>
              <p className="leading-relaxed">
                MindMoneySoul operates strictly as an intermediary technology platform connecting clients with independent, verified psychologists and counsellors. MindMoneySoul does not directly deliver medical diagnosis, clinical judgements, or crisis response.
              </p>
            </div>

            <section className="space-y-2">
              <h3 className="font-serif text-xl text-deep-forest">
                1. Nature of the Service & Non-Emergency Status
              </h3>
              <p>
                The Platform provides discovery, calendar management, and secure communication tools. The platform is not an acute emergency crisis response center. If you are experiencing suicidal ideation, self-harm impulses, or severe psychiatric crisis, please call Tele-MANAS (14416) or visit the nearest hospital emergency room.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-serif text-xl text-deep-forest">
                2. Professional Relationship & Responsibility
              </h3>
              <p>
                Therapy and counselling sessions are conducted under the independent professional judgment and licensure of the chosen practitioner. All clinical psychologists are independently registered with the Rehabilitation Council of India (RCI). The therapeutic contract is formed directly between the client and the practitioner.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-serif text-xl text-deep-forest">
                3. Cancellation, Rescheduling & Refund Policy
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-xs text-muted-text">
                <li><strong>24-Hour Notice:</strong> Appointments can be rescheduled or cancelled with full credit up to 24 hours prior to the scheduled slot time.</li>
                <li><strong>Late Cancellation:</strong> Cancellations made within less than 24 hours of the session may forfeit the practitioner reservation fee to compensate the practitioner&apos;s blocked schedule.</li>
                <li><strong>Practitioner Absence:</strong> In the rare event a practitioner must reschedule or cancel, you receive an immediate full refund or priority reschedule.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-serif text-xl text-deep-forest">
                4. Code of Conduct & Safety
              </h3>
              <p>
                Both clients and practitioners agree to engage in respectful, safe, and professional interactions. Harassment, abuse, recording of sessions without consent, or illicit behavior will result in immediate suspension from the platform.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
