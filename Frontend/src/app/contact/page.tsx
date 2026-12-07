"use client";

import * as React from "react";
import {
  Mail,
  MapPin,
  ShieldCheck,
  Send,
  AlertTriangle,
  PhoneCall,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrganicContainer } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Toast, ToastProps } from "@/components/ui/Toast";

export default function ContactPage() {
  const [activeToast, setActiveToast] = React.useState<ToastProps | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setActiveToast({
        type: "success",
        title: "Message Received",
        message: "Thank you for reaching out. Our support team will reply within 24 hours.",
      });
      (e.target as HTMLFormElement).reset();
    }, 1200);
  };

  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      <EmergencyBanner />
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-8 sm:pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <OrganicContainer className="relative">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-border-subtle text-xs font-semibold text-deep-forest shadow-soft-xs">
                <Mail className="w-3.5 h-3.5 text-sage" />
                Support & Inquiries
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest font-normal tracking-tight leading-[1.18]">
                We&apos;re Here to Listen & Assist —{" "}
                <span className="font-semibold text-[#3F6355]">Get in Touch</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-text leading-relaxed">
                Whether you have questions about booking a consultation, require practitioner
                onboarding guidance, or need grievance assistance, our support team responds with care.
              </p>
            </div>
          </OrganicContainer>
        </section>

        {/* Contact Form & Contact Details Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Column */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border border-border-subtle shadow-soft-xs space-y-6">
              <div>
                <h3 className="font-serif text-2xl text-deep-forest">
                  Send us a Message
                </h3>
                <p className="text-xs text-muted-text mt-1">
                  We typically respond within 1 business day.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    placeholder="Your name"
                    required
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="name@example.com"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Phone Number (Optional)"
                    type="tel"
                    placeholder="+91 98765 43210"
                  />
                  <Select
                    label="Inquiry Type"
                    options={[
                      { value: "general", label: "General Question" },
                      { value: "booking", label: "Booking Assistance" },
                      { value: "therapist", label: "Practitioner Application" },
                      { value: "grievance", label: "Grievance / Dispute" },
                    ]}
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="block text-xs font-semibold tracking-wide uppercase text-ink/75">
                    Your Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="How can our support team help you?"
                    className="w-full px-4 py-2.5 rounded-2xl bg-white border border-border-subtle text-ink text-sm transition-all focus:outline-none focus:border-deep-forest focus:ring-2 focus:ring-deep-forest/15 shadow-soft-xs"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isSubmitting}
                  className="rounded-2xl px-6 gap-2 text-xs font-semibold"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </Button>
              </form>
            </div>

            {/* Support Info & Grievance Officer Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle shadow-soft-xs space-y-6">
                <h3 className="font-serif text-xl text-deep-forest">
                  Office & Contact Points
                </h3>

                <div className="space-y-4 text-xs">
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-deep-forest shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-deep-forest block">General Support Email</strong>
                      <span className="text-muted-text">support@mindmoneysoul.com</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-deep-forest block">Practitioner Credentialing Desk</strong>
                      <span className="text-muted-text">verification@mindmoneysoul.com</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-deep-forest shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-deep-forest block">Corporate Address</strong>
                      <span className="text-muted-text">
                        MindMoneySoul Technologies Pvt. Ltd.<br />
                        Indiranagar, Bengaluru, Karnataka 560038, India
                      </span>
                    </div>
                  </div>
                </div>

                {/* Grievance Redressal (IT Act Statutory Compliance) */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-border-subtle text-xs space-y-1">
                  <strong className="text-deep-forest block text-xs">
                    Grievance Officer (IT Rules 2021 Compliance)
                  </strong>
                  <p className="text-muted-text">
                    Name: Grievance Officer, MindMoneySoul<br />
                    Email: grievance@mindmoneysoul.com<br />
                    Response window: 24 to 48 working hours.
                  </p>
                </div>
              </div>

              {/* Emergency Alert Box */}
              <div className="p-6 rounded-3xl bg-[#FAF0EC] border border-[#F0D5CB] text-[#7A3C2A] space-y-3">
                <div className="flex items-center gap-2 font-semibold text-xs text-terracotta-dark">
                  <AlertTriangle className="w-4 h-4 text-terracotta" />
                  <span>Immediate Crisis Guidance</span>
                </div>
                <p className="text-xs text-[#7A3C2A] leading-relaxed">
                  MindMoneySoul is an appointment discovery platform, not an emergency response unit.
                  If you or a loved one are in immediate distress:
                </p>
                <div className="pt-1">
                  <a
                    href="tel:14416"
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white text-terracotta-dark font-bold text-xs border border-terracotta/30 hover:bg-terracotta-light transition-colors"
                  >
                    <PhoneCall className="w-3 h-3" />
                    Call Tele-MANAS (14416) Toll-Free
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Toast Notification */}
      {activeToast && (
        <div className="fixed bottom-6 right-6 z-50">
          <Toast
            type={activeToast.type}
            title={activeToast.title}
            message={activeToast.message}
            onClose={() => setActiveToast(null)}
          />
        </div>
      )}

      <Footer />
    </div>
  );
}
