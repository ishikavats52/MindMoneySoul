"use client";

import * as React from "react";
import Link from "next/link";
import {
  Calendar,
  ShieldCheck,
  FileCheck2,
  Clock,
  IndianRupee,
  Wallet,
  Bell,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { ProfessionalShell } from "@/components/professional/ProfessionalShell";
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
    totalNetEarnings: number;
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
    notifications: { id: string; title: string; body: string }[];
  };
}

export function ProfessionalDashboardClient({ profile }: DashboardProps) {
  return (
    <ProfessionalShell fullName={profile.fullName} slug={profile.slug}>
      <div className="space-y-8">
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
          <div className="flex flex-wrap gap-2">
            <Link href="/professional/availability">
              <Button variant="primary" size="sm" className="rounded-xl text-xs gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Manage Availability</span>
              </Button>
            </Link>
            <Link href="/professional/credentials">
              <Button variant="secondary" size="sm" className="rounded-xl text-xs">
                Credential Vault
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
            <Link href="/professional/appointments" className="text-[11px] font-semibold text-deep-forest underline inline-block">
              Manage queue &rarr;
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-text">
              <span>Net Practitioner Share</span>
              <Wallet className="w-4 h-4 text-deep-forest" />
            </div>
            <div className="font-serif text-3xl font-bold text-deep-forest">
              {formatINR(profile.totalNetEarnings)}
            </div>
            <Link href="/professional/earnings" className="text-[11px] font-semibold text-deep-forest underline inline-block">
              View ledger &rarr;
            </Link>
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
              Stored in private compliance vault
            </p>
          </div>
        </div>

        {/* Upcoming Sessions & Services */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-border-subtle space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-deep-forest">
                Recent & Upcoming Client Sessions
              </h2>
              <Link href="/professional/appointments" className="text-xs font-semibold text-deep-forest underline inline-flex items-center gap-1">
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {profile.bookings.length === 0 ? (
              <p className="text-xs text-muted-text py-6 text-center bg-soft-sage/40 rounded-2xl">
                No appointments scheduled yet. Your profile is live and discoverable!
              </p>
            ) : (
              <div className="space-y-3">
                {profile.bookings.slice(0, 6).map((b) => (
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

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-border-subtle space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-deep-forest">
                  Public Offerings
                </h2>
                <Link href="/professional/services" className="text-xs font-semibold text-deep-forest underline">
                  Edit Fees
                </Link>
              </div>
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

            {profile.notifications.length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-border-subtle space-y-3">
                <h2 className="font-serif text-lg text-deep-forest flex items-center gap-2">
                  <Bell className="w-4 h-4 text-deep-forest" />
                  <span>Notifications</span>
                </h2>
                <div className="space-y-2 text-xs">
                  {profile.notifications.map((n) => (
                    <div key={n.id} className="p-3 rounded-2xl bg-soft-sage/40 border border-border-subtle">
                      <div className="font-semibold text-deep-forest">{n.title}</div>
                      <p className="text-muted-text">{n.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProfessionalShell>
  );
}
