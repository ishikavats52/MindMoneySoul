"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Ban,
  FileText,
  ExternalLink,
  Clock,
  Lock,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";

interface ReviewClientProps {
  webUrl: string;
  profile: {
    id: string;
    slug: string;
    fullName: string;
    designation: string;
    experienceYears: number;
    qualificationSummary: string;
    bio: string;
    therapeuticApproach: string;
    languages: string[];
    specialties: string[];
    city: string;
    officeAddress: string | null;
    privateHomeAddress: string | null;
    isRciRegistered: boolean;
    rciNumber: string | null;
    startingFeeInINR: number;
    verificationStatus: string;
    adminReviewNote: string | null;
    email: string | null;
    phone: string | null;
    credentials: {
      id: string;
      type: string;
      title: string;
      registrationNumber: string | null;
      fileName: string;
      fileSizeBytes: number;
      status: string;
    }[];
    services: {
      id: string;
      mode: string;
      title: string;
      feeInINR: number;
      durationMinutes: number;
    }[];
  };
}

export function AdminProfessionalReviewClient({ webUrl, profile }: ReviewClientProps) {
  const router = useRouter();
  const [reviewNote, setReviewNote] = React.useState(profile.adminReviewNote || "");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const handleDecision = async (
    verificationStatus: "UNDER_REVIEW" | "APPROVED" | "NEEDS_MORE_INFO" | "REJECTED" | "SUSPENDED"
  ) => {
    setError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/professionals/${profile.id}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verificationStatus,
          reviewNote,
          verifyAllCredentials: verificationStatus === "APPROVED",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update status.");
        return;
      }
      setSuccessMsg(`Status updated to ${verificationStatus} and recorded in audit log.`);
      router.refresh();
    } catch {
      setError("Network error applying decision.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/professionals"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-deep-forest hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Verification Queue</span>
        </Link>

        {profile.verificationStatus === "APPROVED" && (
          <a href={`${webUrl}/therapists/${profile.slug}`} target="_blank" rel="noreferrer">
            <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1.5">
              <span>View Live Public Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        )}
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-status-danger">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-status-success font-semibold">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-serif text-3xl text-deep-forest">{profile.fullName}</h1>
                <p className="text-xs font-semibold text-[#3F6355]">
                  {profile.designation} &bull; {profile.experienceYears}+ years &bull; {profile.city}
                </p>
                <p className="text-xs text-muted-text mt-1">
                  {profile.email} &bull; {profile.phone}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-pale-sage text-deep-forest border border-border-soft">
                {profile.verificationStatus}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-soft-sage/50 border border-border-subtle text-xs space-y-1.5">
              <div>
                <strong>Qualification:</strong> {profile.qualificationSummary}
              </div>
              <div>
                <strong>RCI Registered:</strong>{" "}
                {profile.isRciRegistered ? `Yes (${profile.rciNumber})` : "No"}
              </div>
              <div>
                <strong>Languages:</strong> {profile.languages.join(", ")}
              </div>
              <div>
                <strong>Specialties:</strong> {profile.specialties.join(", ")}
              </div>
              {profile.officeAddress && (
                <div>
                  <strong>Public Clinic Address:</strong> {profile.officeAddress}
                </div>
              )}
              {profile.privateHomeAddress && (
                <div className="text-terracotta-dark flex items-center gap-1.5 pt-1">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    <strong>Private Residential Address (Internal):</strong> {profile.privateHomeAddress}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <strong className="text-deep-forest block">Biography</strong>
              <p className="text-muted-text leading-relaxed">{profile.bio}</p>
            </div>

            <div className="space-y-2 text-xs">
              <strong className="text-deep-forest block">Proposed Services</strong>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {profile.services.map((s) => (
                  <div key={s.id} className="p-3 rounded-xl bg-stone-50 border border-border-subtle flex justify-between">
                    <span>
                      {s.title} ({s.durationMinutes}m)
                    </span>
                    <strong>{formatINR(s.feeInINR)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-4">
            <h2 className="font-serif text-xl text-deep-forest">
              Uploaded Credential Documents (Private Vault)
            </h2>
            <div className="space-y-2.5">
              {profile.credentials.map((cred) => (
                <div
                  key={cred.id}
                  className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle flex items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-deep-forest shrink-0" />
                    <div className="min-w-0">
                      <div className="font-semibold text-deep-forest truncate">{cred.title}</div>
                      <div className="text-[11px] text-muted-text">
                        {cred.type} &bull; {cred.fileName} ({Math.round(cred.fileSizeBytes / 1024)} KB)
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-border-subtle">
                      {cred.status}
                    </span>
                    <a
                      href={`/api/credentials/${cred.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-deep-forest text-warm-ivory font-semibold hover:bg-deep-forest-dark transition-colors"
                    >
                      Open Document
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-md space-y-5 sticky top-20">
          <div className="space-y-1 pb-4 border-b border-border-subtle">
            <h2 className="font-serif text-2xl text-deep-forest flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-deep-forest" />
              Verification Decision
            </h2>
            <p className="text-xs text-muted-text">
              Approving immediately publishes this profile to the public Web directory and unlocks their Practitioner Dashboard.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-ink/75">
              Reviewer Note / Reason
            </label>
            <textarea
              rows={4}
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder="e.g. RCI CRR number verified against national registry; degree certificate legible."
              className="w-full px-4 py-2.5 rounded-2xl bg-soft-sage/30 border border-border-subtle text-xs focus:outline-none focus:border-deep-forest"
            />
          </div>

          <div className="space-y-2.5">
            <Button
              type="button"
              variant="primary"
              isLoading={isSubmitting}
              onClick={() => handleDecision("APPROVED")}
              className="w-full rounded-2xl gap-2 bg-status-success hover:bg-emerald-800"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve & Publish Profile</span>
            </Button>

            <Button
              type="button"
              variant="secondary"
              isLoading={isSubmitting}
              onClick={() => handleDecision("UNDER_REVIEW")}
              className="w-full rounded-2xl gap-2"
            >
              <Clock className="w-4 h-4" />
              <span>Mark Under Review</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              isLoading={isSubmitting}
              onClick={() => handleDecision("NEEDS_MORE_INFO")}
              className="w-full rounded-2xl gap-2 border-amber-300 text-amber-800 hover:bg-amber-50"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Request More Info</span>
            </Button>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={isSubmitting}
                onClick={() => handleDecision("REJECTED")}
                className="rounded-xl gap-1.5 border-red-200 text-status-danger hover:bg-red-50 text-xs"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={isSubmitting}
                onClick={() => handleDecision("SUSPENDED")}
                className="rounded-xl gap-1.5 border-red-200 text-status-danger hover:bg-red-50 text-xs"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Suspend</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
