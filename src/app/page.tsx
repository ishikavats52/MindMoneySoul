"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Lock,
  PhoneCall,
  Video,
  Building,
  Home,
  Search,
  ChevronRight,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import {
  OrganicContainer,
  Card,
  CardHeader,
  CardFooter,
  FloatingStatBadge,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge, VerificationBadge, ModeBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Toast, ToastProps } from "@/components/ui/Toast";
import { TherapistCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  MOCK_PROFESSIONALS,
  MOCK_DATA_DISCLAIMER,
} from "@/data/mock";
import { formatINR } from "@/lib/utils";

export default function Phase0FoundationPage() {
  // Interactive Showcase States
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [activeToast, setActiveToast] = React.useState<ToastProps | null>(null);
  const [showSkeleton, setShowSkeleton] = React.useState(false);
  const [isButtonLoading, setIsButtonLoading] = React.useState(false);

  const triggerToast = (type: "success" | "info" | "warning") => {
    setActiveToast({
      type,
      title:
        type === "success"
          ? "Preference Saved"
          : type === "warning"
          ? "Non-Emergency Platform"
          : "Discreet & Confidential",
      message:
        type === "success"
          ? "Your language and communication preferences are updated."
          : type === "warning"
          ? "For crisis support, please reach out to Tele-MANAS at 14416."
          : "Session details and intake forms are encrypted end-to-end.",
    });

    setTimeout(() => {
      setActiveToast(null);
    }, 4500);
  };

  const sampleAvatars = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
  ];

  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      {/* 1. Universal Crisis Helpline Notice */}
      <EmergencyBanner />

      {/* 2. Global Navigation Header */}
      <Header />

      <main className="flex-1">
        {/* =========================================================================
            HERO SECTION
            Aesthetic inspired directly by the user-provided design reference:
            Calm sage background container, organic rounded framing, soft typography,
            authentic photo with floating statistic badges and avatar pill action.
        ========================================================================= */}
        <section className="pt-6 sm:pt-10 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          {/* Phase 0 Badge Notice */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 px-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-soft-sage border border-border-subtle text-xs font-semibold text-deep-forest">
              <span className="w-2 h-2 rounded-full bg-status-success animate-calm-pulse" />
              Phase 0 Foundation & Design System Active
            </div>
            <div className="text-xs text-muted-text">
              Design Token Preview &bull; Responsive Primitives &bull; Accessible
            </div>
          </div>

          {/* Main Organic Hero Container */}
          <OrganicContainer className="relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Column: Empathetic Copy & Primary CTAs */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-border-subtle shadow-soft-xs text-xs font-semibold text-deep-forest tracking-wide">
                  <Sparkles className="w-3.5 h-3.5 text-sage" />
                  Empowering your mental well-being
                </div>

                <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.25rem] text-deep-forest font-normal tracking-tight leading-[1.18]">
                  Your path to mental well-being with{" "}
                  <span className="text-[#3F6355] font-serif italic">
                    MindMoneySoul
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-muted-text font-normal leading-relaxed max-w-xl">
                  Our mission is to provide compassionate, evidence-based mental
                  health support tailored to each individual&apos;s needs. Connect with
                  strictly verified clinical psychologists and certified counsellors
                  across India.
                </p>

                {/* Primary Action Button - Pill with Avatar (matches reference image style) */}
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Button
                    variant="pill-action"
                    size="lg"
                    avatarSrc="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=150&q=80"
                    avatarAlt="Verified Psychologist"
                    onClick={() => triggerToast("info")}
                  >
                    <span>Let&apos;s talk with us</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>

                  <Button
                    variant="outline"
                    size="md"
                    className="rounded-full px-6 bg-white/60 hover:bg-white"
                    onClick={() => setIsModalOpen(true)}
                  >
                    Explore System Tokens
                  </Button>
                </div>

                <div className="flex items-center gap-6 pt-4 text-xs text-muted-text">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-status-success" />
                    <span>RCI Licensed & Vetted</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-deep-forest" />
                    <span>100% Confidential & Private</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Imagery with Floating Metrics */}
              <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
                <div className="relative w-full max-w-md aspect-[4/4.6] rounded-[2.25rem] sm:rounded-[2.75rem] overflow-hidden shadow-soft-xl border-4 border-white/90">
                  <Image
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80"
                    alt="Warm, supportive human dialogue in therapy"
                    fill
                    className="object-cover object-top"
                    priority
                    unoptimized
                  />
                  {/* Subtle inner gradient shade */}
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-forest/30 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Floating Metric Badge 1: Top-Right (matches reference: 85% of clients...) */}
                <div className="absolute -top-4 -right-2 sm:-right-4 animate-calm-float z-20">
                  <FloatingStatBadge
                    percentage="85%"
                    label="of clients experience positive emotional changes"
                    className="border-white/90"
                  />
                </div>

                {/* Floating Metric Badge 2: Bottom-Left (matches reference: 99% satisfaction rate...) */}
                <div className="absolute -bottom-6 -left-2 sm:-left-6 z-20">
                  <FloatingStatBadge
                    percentage="99%"
                    label="satisfaction rate from client feedback"
                    avatars={sampleAvatars}
                    className="border-white/90"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Partner Trust Network Bar (as seen in reference design) */}
            <div className="mt-16 pt-8 border-t border-border-subtle/80">
              <p className="text-xs uppercase tracking-wider font-semibold text-muted-text mb-5 text-center sm:text-left">
                We&apos;ve partnered with a network of trusted professionals & clinical bodies
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 items-center opacity-75">
                {[
                  { name: "Tele-MANAS", role: "Govt. Helpline" },
                  { name: "RCI Registry", role: "Clinical Licensure" },
                  { name: "NIMHANS Alumni", role: "Specialists" },
                  { name: "CBT Network", role: "Evidence Care" },
                  { name: "Expressive Arts", role: "Holistic Therapy" },
                  { name: "MindWell India", role: "Advisory" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center sm:items-start p-2.5 rounded-xl bg-white/40 border border-white/60 hover:bg-white/80 transition-colors"
                  >
                    <span className="font-serif text-sm font-bold text-deep-forest tracking-tight">
                      {item.name}
                    </span>
                    <span className="text-[10px] text-muted-text">
                      {item.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </OrganicContainer>
        </section>

        {/* =========================================================================
            SECTION 3: FOUR CORE CONSULTATION MODES
            (Counselling on Call, Clinical Psychology, Doorstep, In-Office)
        ========================================================================= */}
        <section id="services" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Flexible Care Pathways
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Therapy tailored to your comfort & pace
            </h2>
            <p className="text-sm sm:text-base text-muted-text leading-relaxed">
              Every mind is unique. Choose the consultation mode that fits your lifestyle,
              location, and personal privacy needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Counselling on Call",
                mode: "CALL" as const,
                description:
                  "Discreet, voice-only sessions when you need empathetic clarity without turning on your camera.",
                fee: "From ₹900 / session",
                icon: <PhoneCall className="w-5 h-5 text-deep-forest" />,
                badge: "Immediate & Discreet",
              },
              {
                title: "Clinical Psychology",
                mode: "ONLINE_VIDEO" as const,
                description:
                  "Evidence-based psychotherapy and diagnostics with licensed RCI practitioners via secure video.",
                fee: "From ₹1,400 / session",
                icon: <Video className="w-5 h-5 text-deep-forest" />,
                badge: "RCI Licensed",
              },
              {
                title: "Doorstep Consultation",
                mode: "DOORSTEP" as const,
                description:
                  "Compassionate, verified therapists visit your home. Ideal for senior care, post-op, or mobility needs.",
                fee: "From ₹2,200 / session",
                icon: <Home className="w-5 h-5 text-terracotta" />,
                badge: "Select Cities",
              },
              {
                title: "In-Office Visits",
                mode: "IN_OFFICE" as const,
                description:
                  "Traditional in-person consultations in calm, soundproof private clinics across major metros.",
                fee: "From ₹1,800 / session",
                icon: <Building className="w-5 h-5 text-deep-forest" />,
                badge: "Bengaluru, Delhi, Chennai",
              },
            ].map((service, index) => (
              <Card
                key={index}
                hoverEffect
                className="flex flex-col justify-between p-6 bg-white border-border-subtle"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-soft-sage flex items-center justify-center border border-border-subtle">
                      {service.icon}
                    </div>
                    <Badge variant="sage" size="sm">
                      {service.badge}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-deep-forest">
                      {service.title}
                    </h3>
                    <p className="text-xs text-muted-text mt-2 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-border-subtle/60 flex items-center justify-between">
                  <span className="text-xs font-semibold text-deep-forest">
                    {service.fee}
                  </span>
                  <Link
                    href="/find-a-therapist"
                    className="text-xs font-semibold text-deep-forest hover:text-[#3F6355] flex items-center gap-1 group"
                  >
                    View Slots
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* =========================================================================
            SECTION 4: FEATURED VERIFIED PROFESSIONALS (MOCK DATA COMPONENT DEMO)
            Shows how therapist cards, credential badges, and pricing render cleanly.
        ========================================================================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-soft-sage/40 rounded-[2.5rem] my-8 border border-border-subtle/80">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-text">
                Verified Directory Preview
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
                Featured Verified Practitioners
              </h2>
              <p className="text-sm text-muted-text max-w-xl">
                Every therapist below is verified with official clinical registry records.
                <span className="block text-[11px] text-terracotta mt-1 font-medium">
                  {MOCK_DATA_DISCLAIMER}
                </span>
              </p>
            </div>

            {/* Skeleton Toggle for Reviewing Loading States */}
            <div className="flex items-center gap-3">
              <Button
                variant={showSkeleton ? "primary" : "outline"}
                size="sm"
                onClick={() => setShowSkeleton(!showSkeleton)}
                className="rounded-full text-xs"
              >
                {showSkeleton ? "Show Live Profiles" : "Simulate Skeleton Loading"}
              </Button>
            </div>
          </div>

          {/* Directory Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {showSkeleton ? (
              <>
                <TherapistCardSkeleton />
                <TherapistCardSkeleton />
                <TherapistCardSkeleton />
              </>
            ) : (
              MOCK_PROFESSIONALS.map((therapist) => (
                <Card
                  key={therapist.id}
                  hoverEffect
                  className="bg-white border-border-subtle flex flex-col justify-between"
                >
                  <CardHeader className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="relative w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-border-subtle shadow-soft-xs">
                        <Image
                          src={therapist.avatarUrl}
                          alt={therapist.fullName}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-serif text-xl font-normal text-deep-forest truncate">
                            {therapist.fullName}
                          </h4>
                        </div>
                        <p className="text-xs font-medium text-[#3F6355]">
                          {therapist.title} &bull; {therapist.experienceYears}+ yrs exp
                        </p>
                        <div className="mt-1">
                          <VerificationBadge
                            status={therapist.verificationStatus}
                            isRci={therapist.isRciRegistered}
                            rciNumber={therapist.rciNumber}
                          />
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-muted-text line-clamp-2 leading-relaxed">
                      {therapist.bio}
                    </p>

                    <div className="space-y-2 pt-2">
                      <div className="text-[11px] font-medium text-stone-500">
                        Languages:{" "}
                        <span className="text-ink font-semibold">
                          {therapist.languages.join(", ")}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {therapist.specialties.map((spec, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-soft-sage text-deep-forest px-2 py-0.5 rounded-full border border-border-subtle"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </CardHeader>

                  <CardFooter className="flex-col items-stretch pt-4 border-t border-border-subtle/50 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="text-muted-text">Starting fee: </span>
                        <strong className="text-deep-forest text-sm">
                          {formatINR(therapist.startingFee)}
                        </strong>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-muted-text">
                        <Calendar className="w-3.5 h-3.5 text-status-success" />
                        <span>{therapist.nextAvailableSlot}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => triggerToast("info")}
                        className="rounded-xl text-xs"
                      >
                        View Profile
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => triggerToast("success")}
                        className="rounded-xl text-xs"
                      >
                        Book Slot
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* =========================================================================
            SECTION 5: INTERACTIVE COMPONENT & DESIGN SYSTEM SANDBOX
            Validates buttons, inputs, modals, toasts, empty states, and tokens.
        ========================================================================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Phase 0 Design System Inspection
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Interactive Component Sandbox
            </h2>
            <p className="text-sm text-muted-text">
              Test all reusable primitives, keyboard focus outlines, toast notifications,
              modals, inputs, and state behaviors built for MindMoneySoul.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Sandbox: Buttons & Badges */}
            <Card className="p-6 sm:p-8 bg-white border-border-subtle space-y-6">
              <h3 className="font-serif text-xl text-deep-forest border-b border-border-subtle/80 pb-3">
                Buttons & Feedback Triggers
              </h3>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="primary"
                    onClick={() => triggerToast("success")}
                  >
                    Primary Button
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => triggerToast("info")}
                  >
                    Secondary
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => triggerToast("warning")}
                  >
                    Outline
                  </Button>
                  <Button
                    variant="terracotta"
                    onClick={() => triggerToast("warning")}
                  >
                    Terracotta Accent
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    isLoading={isButtonLoading}
                    onClick={() => {
                      setIsButtonLoading(true);
                      setTimeout(() => setIsButtonLoading(false), 2000);
                    }}
                  >
                    {isButtonLoading ? "Processing" : "Test Loading State"}
                  </Button>
                  <Button
                    variant="pill-action"
                    size="sm"
                    avatarSrc="https://images.unsplash.com/photo-1594824813589-a2995914fa61?auto=format&fit=crop&w=150&q=80"
                    onClick={() => setIsModalOpen(true)}
                  >
                    Pill Action (Open Modal)
                  </Button>
                </div>
              </div>

              {/* Badges Preview */}
              <div className="pt-4 border-t border-border-subtle/80 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-text">
                  Design Tokens & Badges
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <VerificationBadge status="APPROVED" isRci={true} rciNumber="A19842-RCI" />
                  <VerificationBadge status="APPROVED" isRci={false} />
                  <VerificationBadge status="UNDER_REVIEW" />
                  <ModeBadge mode="ONLINE_VIDEO" />
                  <ModeBadge mode="CALL" />
                  <ModeBadge mode="DOORSTEP" />
                  <ModeBadge mode="IN_OFFICE" />
                </div>
              </div>
            </Card>

            {/* Right Sandbox: Inputs & Form Controls */}
            <Card className="p-6 sm:p-8 bg-white border-border-subtle space-y-6">
              <h3 className="font-serif text-xl text-deep-forest border-b border-border-subtle/80 pb-3">
                Form Inputs & Filter Primitives
              </h3>

              <div className="space-y-4">
                <Input
                  label="Search Concern or Specialization"
                  placeholder="e.g. Anxiety, Burnout, Sleep..."
                  startIcon={<Search className="w-4 h-4" />}
                  helperText="Search across 40+ structured non-clinical concern areas"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Preferred Language"
                    options={[
                      { value: "all", label: "All Languages" },
                      { value: "hi", label: "Hindi (हिंदी)" },
                      { value: "en", label: "English" },
                      { value: "bn", label: "Bengali (বাংলা)" },
                      { value: "ta", label: "Tamil (தமிழ்)" },
                      { value: "mr", label: "Marathi (मराठी)" },
                    ]}
                  />
                  <Select
                    label="Consultation Mode"
                    options={[
                      { value: "all", label: "Any Mode" },
                      { value: "online", label: "Online Video" },
                      { value: "call", label: "Counselling on Call" },
                      { value: "doorstep", label: "Doorstep Visit" },
                      { value: "office", label: "In-Clinic Office" },
                    ]}
                  />
                </div>

                <Input
                  label="Demonstration Error Field"
                  defaultValue="Invalid input text"
                  error="This demonstrates the accessible WCAG error state styling"
                />
              </div>
            </Card>
          </div>

          {/* Color Palette Tokens Preview Swatches */}
          <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-white border border-border-subtle shadow-soft-xs">
            <h3 className="font-serif text-xl text-deep-forest mb-4">
              MindMoneySoul Color Palette & Design Tokens
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 text-xs">
              {[
                { name: "Warm Ivory", hex: "#FAF7F2", bg: "bg-warm-ivory", text: "text-ink", border: true },
                { name: "Deep Forest", hex: "#24483F", bg: "bg-deep-forest", text: "text-white" },
                { name: "Sage", hex: "#9BAF9F", bg: "bg-sage", text: "text-deep-forest" },
                { name: "Pale Sage", hex: "#E8EFE9", bg: "bg-pale-sage", text: "text-deep-forest", border: true },
                { name: "Soft Sage", hex: "#F3F6F3", bg: "bg-soft-sage", text: "text-deep-forest", border: true },
                { name: "Muted Terracotta", hex: "#C98268", bg: "bg-terracotta", text: "text-white" },
                { name: "Ink / Body Text", hex: "#27332F", bg: "bg-ink", text: "text-white" },
              ].map((token, i) => (
                <div
                  key={i}
                  className="space-y-1.5 p-3 rounded-2xl border border-border-subtle/80 bg-stone-50/50"
                >
                  <div
                    className={`h-12 w-full rounded-xl ${token.bg} ${
                      token.border ? "border border-border-subtle" : ""
                    } shadow-soft-xs flex items-center justify-center font-mono text-[10px] ${token.text}`}
                  >
                    {token.hex}
                  </div>
                  <div className="font-semibold text-deep-forest text-xs">{token.name}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Empty State Preview */}
          <div className="mt-8">
            <EmptyState
              title="No Appointments Scheduled"
              description="When you book your first therapy or counselling session, it will be organized here with private joining details."
              actionLabel="Browse Verified Directory"
              onAction={() => triggerToast("info")}
            />
          </div>
        </section>
      </main>

      {/* Interactive Modal Component Demo */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="MindMoneySoul Foundation Architecture"
        description="Phase 0 Design System & Architecture Review"
      >
        <div className="space-y-4 text-sm text-ink/80 leading-relaxed">
          <p>
            This interactive dialog demonstrates the accessible <strong>Modal</strong> component
            with smooth backdrop blur, keyboard ESC dismissal, and focus trapping.
          </p>
          <div className="p-4 rounded-2xl bg-soft-sage border border-border-subtle space-y-2">
            <h4 className="font-semibold text-deep-forest text-xs uppercase tracking-wider">
              Phase 0 Deliverables Summary:
            </h4>
            <ul className="list-disc pl-5 space-y-1 text-xs text-muted-text">
              <li>Next.js 16 App Router + React 19 + TypeScript strict mode</li>
              <li>Tailwind CSS v4 theme with warm ivory, sage, deep forest, and terracotta tokens</li>
              <li>Organic framing container matching the reference design layout</li>
              <li>Reusable buttons, inputs, selects, badges, cards, modals, toasts, and skeletons</li>
              <li>Strictly segregated mock data layer with realistic Indian qualifications (RCI)</li>
              <li>Permanent crisis disclaimer with Tele-MANAS (14416) hotline visibility</li>
            </ul>
          </div>
          <div className="flex justify-end pt-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setIsModalOpen(false);
                triggerToast("success");
              }}
            >
              Acknowledge & Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Floating Interactive Toast */}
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

      {/* 6. Empathetic Global Footer */}
      <Footer />
    </div>
  );
}
