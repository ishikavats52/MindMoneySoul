"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Calendar,
  ShieldCheck,
  ExternalLink,
  LogOut,
  FileCheck2,
  Clock,
  IndianRupee,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";

interface DashboardProps {
  profile: {
    id: string;
    slug: string;
    fullName: string;
    designation: string;
    city: string;
    startingFeeInINR: number;
    isRciRegistered: boolean;
    rciNumber: string | null;
    services: { id: string; title: string; mode: string; feeInINR: number; durationMinutes: number }[];
    credentials: { id: string; title: string; status: string }[];
    bookings: {
      id: string;
      bookingRef: string;
      scheduledDate: string;
      scheduledTime: string;
      mode: string;
      feeInINR: number;
      status: string;
      customerName: string;
    }[];
  };
}

export function ProfessionalDashboardClient({ profile }: DashboardProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/professional/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-warm-ivory text-ink flex flex-col">
      <header className="px-6 py-4 border-b border-border-subtle bg-white/90 backdrop-blur-sm flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 text-deep-forest">
          <div className="w-8 h-8 rounded-xl bg-deep-forest text-warm-ivory flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-sage" />
          </div>
          <span className="font-serif text-lg font-bold">MindMoneySoul</span>
          <span className="text-[11px] bg-emerald-50 text-status-success border border-emerald-200 px-2.5 py-0.5 rounded-full font-semibold ml-1">
            Verified Practitioner
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link href={`/therapists/${profile.slug}`}>
            <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1.5">
              <span>Public Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-xs">
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </Button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Welcome Banner */}
        <div className="bg-[#EAF0EB] rounded-[2rem] border border-border-soft p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-status-success">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Approved & Listed in Public Directory</span>
            </div>
            <h1 className="font-serif text-3xl text-deep-forest">
              Welcome, {profile.fullName}
            </h1>
            <p className="text-xs text-muted-text">
              {profile.designation} &bull; {profile.city}
              {profile.isRciRegistered && profile.rciNumber
                ? ` • CRR ${profile.rciNumber}`
                : ""}
            </p>
          </div>
          <Link href="/professional/application-status">
            <Button variant="secondary" size="sm" className="rounded-xl text-xs">
              View Credential Vault
            </Button>
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-text">
              <span>Active Services</span>
              <Clock className="w-4 h-4 text-deep-forest" />
            </div>
            <div className="font-serif text-3xl font-bold text-deep-forest">
              {profile.services.length}
            </div>
            <p className="text-[11px] text-muted-text">
              Starting at {formatINR(profile.startingFeeInINR)} / session
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-text">
              <span>Client Bookings</span>
              <Calendar className="w-4 h-4 text-deep-forest" />
            </div>
            <div className="font-serif text-3xl font-bold text-deep-forest">
              {profile.bookings.length}
            </div>
            <p className="text-[11px] text-muted-text">
              Confirmed & scheduled appointments
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-text">
              <span>Verified Credentials</span>
              <FileCheck2 className="w-4 h-4 text-status-success" />
            </div>
            <div className="font-serif text-3xl font-bold text-deep-forest">
              {profile.credentials.filter((c) => c.status === "VERIFIED").length} /{" "}
              {profile.credentials.length}
            </div>
            <p className="text-[11px] text-muted-text">
              Stored in encrypted compliance vault
            </p>
          </div>
        </div>

        {/* Upcoming Sessions & Services */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl p-6 border border-border-subtle space-y-4">
            <h2 className="font-serif text-xl text-deep-forest">
              Recent & Upcoming Client Sessions
            </h2>
            {profile.bookings.length === 0 ? (
              <p className="text-xs text-muted-text py-6 text-center bg-soft-sage/40 rounded-2xl">
                No appointments scheduled yet. Your profile is live and discoverable!
              </p>
            ) : (
              <div className="space-y-3">
                {profile.bookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-deep-forest">
                        {b.customerName} &bull; {b.bookingRef}
                      </div>
                      <div className="text-muted-text">
                        {b.scheduledDate} at {b.scheduledTime} ({b.mode})
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-status-success border border-emerald-200">
                        {b.status}
                      </span>
                      <div className="font-bold text-deep-forest mt-1">
                        {formatINR(b.feeInINR)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl p-6 border border-border-subtle space-y-4">
            <h2 className="font-serif text-xl text-deep-forest">
              Your Public Consultation Offerings
            </h2>
            <div className="space-y-3">
              {profile.services.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl bg-stone-50 border border-border-subtle flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-deep-forest">{s.title}</div>
                    <div className="text-muted-text">
                      {s.mode} &bull; {s.durationMinutes} mins
                    </div>
                  </div>
                  <div className="flex items-center gap-1 font-bold text-deep-forest text-sm">
                    <IndianRupee className="w-3.5 h-3.5" />
                    <span>{s.feeInINR.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
