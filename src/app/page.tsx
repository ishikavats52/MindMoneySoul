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
  CheckCircle2,
  ChevronRight,
  HeartHandshake,
  UserCheck,
  Clock,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { HeroSearchBar } from "@/components/shared/HeroSearchBar";
import { FaqAccordion } from "@/components/shared/FaqAccordion";
import { DemoActionModal } from "@/components/shared/DemoActionModal";
import {
  OrganicContainer,
  Card,
  CardHeader,
  CardFooter,
  FloatingStatBadge,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, VerificationBadge } from "@/components/ui/Badge";
import {
  MOCK_CONCERN_CATEGORIES,
  MOCK_PROFESSIONALS,
  MOCK_ARTICLES,
  MOCK_FAQS,
  MOCK_TESTIMONIALS,
  MOCK_DATA_DISCLAIMER,
} from "@/data/mock";
import { formatINR } from "@/lib/utils";

export default function HomePage() {
  const [demoModalOpen, setDemoModalOpen] = React.useState(false);
  const [selectedTherapistForDemo, setSelectedTherapistForDemo] = React.useState<string | undefined>();

  const openBookingDemo = (therapistName?: string) => {
    setSelectedTherapistForDemo(therapistName);
    setDemoModalOpen(true);
  };

  const sampleAvatars = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
  ];

  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      {/* 1. Crisis Helpline Notice */}
      <EmergencyBanner />

      {/* 2. Global Navigation Header */}
      <Header />

      <main className="flex-1">
        {/* =========================================================================
            SECTION 1: HERO
            Organic curved container framing, soft sage tints, authentic photo,
            floating stats badges, therapist avatar pill CTA.
        ========================================================================= */}
        <section className="pt-6 sm:pt-10 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <OrganicContainer className="relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Column */}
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

                {/* Pill Action Button with Therapist Avatar */}
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link href="/find-a-therapist">
                    <Button
                      variant="pill-action"
                      size="lg"
                      avatarSrc="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=150&q=80"
                      avatarAlt="Verified Clinical Psychologist"
                    >
                      <span>Let&apos;s talk with us</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>

                  <Link href="/about">
                    <Button
                      variant="outline"
                      size="md"
                      className="rounded-full px-6 bg-white/60 hover:bg-white"
                    >
                      Learn our standards
                    </Button>
                  </Link>
                </div>

                <div className="flex items-center gap-6 pt-3 text-xs text-muted-text">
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

              {/* Right Column: Imagery with Floating Badges */}
              <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
                <div className="relative w-full max-w-md aspect-[4/4.6] rounded-[2.25rem] sm:rounded-[2.75rem] overflow-hidden shadow-soft-xl border-4 border-white/90">
                  <Image
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80"
                    alt="Compassionate, professional mental wellness dialogue"
                    fill
                    className="object-cover object-top"
                    priority
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-forest/30 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Floating Badge 1: 85% */}
                <div className="absolute -top-4 -right-2 sm:-right-4 animate-calm-float z-20">
                  <FloatingStatBadge
                    percentage="85%"
                    label="of clients experience positive emotional changes"
                    className="border-white/90"
                  />
                </div>

                {/* Floating Badge 2: 99% with Avatar Stack */}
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

            {/* Bottom Partner Trust Network Bar */}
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
                  { name: "MindWell India", role: "Clinical Advisory" },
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

          {/* =========================================================================
              SECTION 2: SEARCH ENTRY
              Directly beneath the hero container for immediate discovery.
          ========================================================================= */}
          <div className="mt-8">
            <HeroSearchBar />
          </div>
        </section>

        {/* =========================================================================
            SECTION 3: FOUR CORE SERVICE CARDS
        ========================================================================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Flexible Care Pathways
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Therapy tailored to your comfort & pace
            </h2>
            <p className="text-sm sm:text-base text-muted-text leading-relaxed">
              Every person is unique. Choose the consultation mode that fits your lifestyle,
              location, and personal privacy needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Counselling on Call",
                href: "/counselling-on-call",
                description:
                  "Discreet, voice-only telephone sessions when you need empathetic clarity without turning on your camera.",
                fee: "From ₹900 / session",
                icon: <PhoneCall className="w-5 h-5 text-deep-forest" />,
                badge: "Immediate & Discreet",
              },
              {
                title: "Clinical Psychology",
                href: "/clinical-psychologists",
                description:
                  "Evidence-based psychotherapy and diagnostics with licensed RCI practitioners via secure video.",
                fee: "From ₹1,400 / session",
                icon: <Video className="w-5 h-5 text-deep-forest" />,
                badge: "RCI Licensed",
              },
              {
                title: "Doorstep Consultation",
                href: "/doorstep-consultation",
                description:
                  "Compassionate, verified therapists visit your home. Ideal for senior care, post-op, or mobility needs.",
                fee: "From ₹2,200 / session",
                icon: <Home className="w-5 h-5 text-terracotta" />,
                badge: "Select Cities",
              },
              {
                title: "In-Office Visits",
                href: "/in-office-consultation",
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
                    href={service.href}
                    className="text-xs font-semibold text-deep-forest hover:text-[#3F6355] flex items-center gap-1 group"
                  >
                    Learn More
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* =========================================================================
            SECTION 4: "HOW IT WORKS" — 3 SIMPLE STEPS
        ========================================================================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="rounded-[2.5rem] bg-soft-sage/50 p-8 sm:p-12 lg:p-16 border border-border-subtle">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
              <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-white px-3.5 py-1 rounded-full border border-border-subtle">
                A Gentle, Transparent Journey
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
                How MindMoneySoul works in 3 steps
              </h2>
              <p className="text-sm text-muted-text">
                No complex forms, no clinical pressure, and no hidden subscriptions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {[
                {
                  step: "01",
                  title: "Express Your Comfort Preferences",
                  description:
                    "Filter by language (Hindi, English, Bengali, Tamil, etc.), preferred mode (on-call audio, video, or in-person), and concern areas at your own pace.",
                  icon: <Sparkles className="w-5 h-5 text-deep-forest" />,
                },
                {
                  step: "02",
                  title: "Choose Your Verified Professional",
                  description:
                    "Review transparent credentials, verified RCI registration numbers, therapeutic philosophies, and upfront session fees with zero ambiguity.",
                  icon: <UserCheck className="w-5 h-5 text-deep-forest" />,
                },
                {
                  step: "03",
                  title: "Connect in Complete Privacy",
                  description:
                    "Book your preferred time slot and connect via confidential voice, encrypted video, or a welcoming clinic. We never record or store therapy conversations.",
                  icon: <Lock className="w-5 h-5 text-deep-forest" />,
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-3xl p-8 border border-border-subtle space-y-4 shadow-soft-xs relative flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-pale-sage flex items-center justify-center text-deep-forest">
                        {item.icon}
                      </div>
                      <span className="font-serif text-3xl font-light text-deep-forest/30">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl text-deep-forest">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-text leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-border-subtle/50 flex items-center gap-1.5 text-xs font-semibold text-deep-forest">
                    <CheckCircle2 className="w-3.5 h-3.5 text-status-success" />
                    <span>Clear & Private</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 5: FEATURED VERIFIED PROFESSIONALS (MOCK DIRECTORY)
        ========================================================================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-text">
                Rigorous Credentialing
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
                Featured Verified Practitioners
              </h2>
              <p className="text-sm text-muted-text max-w-xl">
                Every practitioner below has been verified against degree records and professional licensing councils.
                <span className="block text-[11px] text-terracotta mt-1 font-medium">
                  {MOCK_DATA_DISCLAIMER}
                </span>
              </p>
            </div>

            <Link href="/find-a-therapist">
              <Button variant="outline" className="rounded-full text-xs gap-1.5">
                <span>View All Practitioners</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_PROFESSIONALS.slice(0, 3).map((therapist) => (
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
                      <h4 className="font-serif text-xl font-normal text-deep-forest truncate">
                        {therapist.fullName}
                      </h4>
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
                    <Link href={`/therapists/${therapist.slug}`}>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full rounded-xl text-xs"
                      >
                        View Profile
                      </Button>
                    </Link>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => openBookingDemo(therapist.fullName)}
                      className="rounded-xl text-xs"
                    >
                      Book Slot
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>

        {/* =========================================================================
            SECTION 6: CONCERN CATEGORIES
        ========================================================================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-soft-sage/30 rounded-[2.5rem] my-8 border border-border-subtle/60">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-white px-3.5 py-1 rounded-full border border-border-subtle">
              Find Support for Your Reality
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Explore areas of emotional wellness
            </h2>
            <p className="text-sm text-muted-text">
              We never label or diagnose you. Explore evidence-based approaches to common human experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_CONCERN_CATEGORIES.map((concern) => (
              <Link
                key={concern.id}
                href={`/concerns/${concern.slug}`}
                className="group block"
              >
                <div className="p-6 rounded-3xl bg-white border border-border-subtle hover:border-deep-forest/40 transition-all duration-200 shadow-soft-xs hover:shadow-soft-md h-full flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-pale-sage flex items-center justify-center text-deep-forest group-hover:bg-deep-forest group-hover:text-warm-ivory transition-colors">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <h3 className="font-serif text-xl text-deep-forest group-hover:text-[#3F6355] transition-colors">
                      {concern.name}
                    </h3>
                    <p className="text-xs text-muted-text leading-relaxed">
                      {concern.shortDescription}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-border-subtle/50 flex items-center justify-between text-xs font-semibold text-deep-forest">
                    <span>Explore care approach</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* =========================================================================
            SECTION 7: TRUST & VERIFICATION EXPLANATION
        ========================================================================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
                Safe & Regulated Care
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
                Our uncompromising standard for clinical verification
              </h2>
              <p className="text-sm text-muted-text leading-relaxed">
                In India, the title &apos;therapist&apos; is frequently used without clear licensing.
                MindMoneySoul was built to establish absolute consumer clarity:
              </p>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white border border-border-subtle shadow-soft-xs space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-deep-forest text-sm">
                    <ShieldCheck className="w-4 h-4 text-status-success" />
                    <span>RCI Licensure Verification</span>
                  </div>
                  <p className="text-xs text-muted-text">
                    Clinical Psychologists must hold an M.Phil from an RCI-recognized medical institution and an active Central Rehabilitation Register (CRR) number.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-border-subtle shadow-soft-xs space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-deep-forest text-sm">
                    <Lock className="w-4 h-4 text-deep-forest" />
                    <span>Zero Session Recording Policy</span>
                  </div>
                  <p className="text-xs text-muted-text">
                    We do not record, transcribe, or store audio/video sessions. Your consultations exist strictly between you and your professional.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-border-subtle shadow-soft-xs space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-deep-forest text-sm">
                    <HeartHandshake className="w-4 h-4 text-terracotta" />
                    <span>No Algorithmic Diagnosis</span>
                  </div>
                  <p className="text-xs text-muted-text">
                    We never use AI to diagnose you or label clinical severity. Recommendations are strictly preference-filtered and non-prescriptive.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative rounded-[2.5rem] bg-gradient-to-br from-soft-sage to-pale-sage p-8 sm:p-12 border border-border-subtle">
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-6 border-b border-deep-forest/10">
                    <h3 className="font-serif text-2xl text-deep-forest">
                      Verification Checklist
                    </h3>
                    <Badge variant="success">100% Manual Vetting</Badge>
                  </div>

                  <div className="space-y-3.5 text-xs text-ink/80">
                    {[
                      "Identity verification with official Indian government ID (Aadhaar / PAN)",
                      "Post-graduate degree certificate verification from accredited universities",
                      "RCI Central Rehabilitation Register lookup for all Clinical Psychologists",
                      "Verification of clinic premises for In-Office consultation listings",
                      "Mandatory signed agreement adhering to the Mental Healthcare Act 2017",
                      "Transparent flat-fee display with zero hidden platform surprise surcharges",
                    ].map((check, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                        <span>{check}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-6 border-t border-deep-forest/10 flex items-center justify-between">
                    <span className="text-xs text-muted-text">
                      Are you a qualified psychologist or counsellor?
                    </span>
                    <Link href="/contact">
                      <Button variant="outline" size="sm" className="rounded-xl text-xs bg-white">
                        Apply to Join Directory
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 8: TESTIMONIALS (CLEARLY LABELED PLACEHOLDER SAMPLE DATA)
        ========================================================================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Client Perspectives
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Stories of relief, clarity & grounding
            </h2>
            <p className="text-xs text-terracotta font-medium">
              Sample placeholder testimonials for development & interaction preview only. No fake real reviews are depicted.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MOCK_TESTIMONIALS.map((test) => (
              <div
                key={test.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle flex flex-col justify-between space-y-6 shadow-soft-xs"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-deep-forest">
                      {test.concernCategory}
                    </span>
                    <span className="text-[10px] text-muted-text uppercase tracking-wider bg-soft-sage px-2 py-0.5 rounded-full">
                      {test.modeUsed} Mode
                    </span>
                  </div>
                  <p className="text-sm text-ink/80 leading-relaxed italic">
                    &ldquo;{test.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-border-subtle/50 flex items-center justify-between">
                  <div>
                    <h5 className="font-semibold text-xs text-deep-forest">
                      {test.clientAlias}
                    </h5>
                    <p className="text-[11px] text-muted-text">{test.city}</p>
                  </div>
                  <span className="text-[10px] text-stone-400">Sample Preview</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =========================================================================
            SECTION 9: MENTAL WELLNESS ARTICLES
        ========================================================================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-soft-sage/30 rounded-[2.5rem] my-8 border border-border-subtle/60">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-text">
                Evidence-Based Psychoeducation
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
                Mental Wellness Articles & Guides
              </h2>
              <p className="text-sm text-muted-text">
                Thoughtful, clinician-authored articles to help you understand your emotional world.
              </p>
            </div>
            <Link href="/blog">
              <Button variant="outline" className="rounded-full text-xs gap-1.5">
                <span>View Library</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MOCK_ARTICLES.map((article) => (
              <Link
                key={article.id}
                href={`/blog/${article.slug}`}
                className="group block"
              >
                <div className="bg-white rounded-3xl overflow-hidden border border-border-subtle hover:border-deep-forest/40 transition-all duration-200 shadow-soft-xs hover:shadow-soft-md h-full flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={article.coverImage}
                        alt={article.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        unoptimized
                      />
                      <div className="absolute top-3 left-3">
                        <span className="px-3 py-1 rounded-full text-[10px] font-semibold bg-white/90 backdrop-blur-sm text-deep-forest shadow-soft-xs">
                          {article.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-3 text-[11px] text-muted-text">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {article.readTimeMinutes} min read
                        </span>
                        <span>&bull;</span>
                        <span>{article.publishedDate}</span>
                      </div>

                      <h3 className="font-serif text-xl text-deep-forest group-hover:text-[#3F6355] transition-colors leading-snug">
                        {article.title}
                      </h3>

                      <p className="text-xs text-muted-text line-clamp-2 leading-relaxed">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 pt-0 border-t border-border-subtle/50 mt-4 flex items-center justify-between text-xs font-semibold text-deep-forest">
                    <span>Read Article</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* =========================================================================
            SECTION 10: FAQ & REASSURING CTA
        ========================================================================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
          <div className="text-center space-y-3 mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Frequently Asked Questions
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Common questions about beginning therapy
            </h2>
            <p className="text-sm text-muted-text">
              Clear, transparent answers about our verification standards, privacy, and booking.
            </p>
          </div>

          <FaqAccordion items={MOCK_FAQS} />

          {/* Reassuring Final CTA Banner */}
          <div className="mt-16 rounded-[2.5rem] bg-deep-forest text-warm-ivory p-8 sm:p-12 text-center space-y-6 shadow-soft-xl relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-sage/10 blur-2xl pointer-events-none" />
            <div className="relative z-10 max-w-xl mx-auto space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-sage">
                <Sparkles className="w-3.5 h-3.5" />
                Take Your First Gentle Step
              </span>
              <h3 className="font-serif text-2xl sm:text-4xl font-normal tracking-tight">
                You don&apos;t have to navigate everything alone.
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                Connect with an empathetic, certified professional who listens with patience and evidence-based understanding.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <Link href="/find-a-therapist">
                  <Button
                    variant="pill-action"
                    size="lg"
                    avatarSrc="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=150&q=80"
                    className="bg-white text-deep-forest hover:bg-warm-ivory"
                  >
                    <span>Browse Verified Therapists</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
                <Link href="/safety">
                  <Button
                    variant="outline"
                    size="md"
                    className="rounded-full text-warm-ivory border-white/30 hover:bg-white/10"
                  >
                    Crisis Helplines
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Reusable Intentional Action Modal for No Dead CTAs */}
      <DemoActionModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        therapistName={selectedTherapistForDemo}
      />

      {/* 11. Empathetic Global Footer */}
      <Footer />
    </div>
  );
}
