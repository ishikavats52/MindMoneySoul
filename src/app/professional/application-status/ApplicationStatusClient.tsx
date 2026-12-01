"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Upload,
  FileText,
  ArrowRight,
  LogOut,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface StatusClientProps {
  profile: {
    id: string;
    slug: string;
    fullName: string;
    designation: string;
    city: string;
    verificationStatus: string;
    adminReviewNote: string | null;
    isRciRegistered: boolean;
    rciNumber: string | null;
    credentials: {
      id: string;
      type: string;
      title: string;
      fileName: string;
      status: string;
    }[];
  };
}

export function ApplicationStatusClient({ profile }: StatusClientProps) {
  const router = useRouter();
  const [resubmitNote, setResubmitNote] = React.useState("");
  const [documentTitle, setDocumentTitle] = React.useState("Updated Degree / Verification Proof");
  const [additionalFile, setAdditionalFile] = React.useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/professional/login");
    router.refresh();
  };

  const handleResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("resubmissionNote", resubmitNote);
      formData.append("documentTitle", documentTitle);
      if (additionalFile) {
        formData.append("additionalFile", additionalFile);
      }
      const res = await fetch("/api/professional/resubmit", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to resubmit.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error submitting documents.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const status = profile.verificationStatus;

  return (
    <div className="min-h-screen bg-warm-ivory text-ink flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-border-subtle bg-white/90 backdrop-blur-sm flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-deep-forest">
          <div className="w-8 h-8 rounded-xl bg-deep-forest text-warm-ivory flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-sage" />
          </div>
          <span className="font-serif text-lg font-bold">MindMoneySoul</span>
          <span className="text-[11px] bg-soft-sage px-2.5 py-0.5 rounded-full font-semibold ml-2">
            Practitioner Verification
          </span>
        </Link>

        <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-xs">
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </Button>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Status Banner */}
        <div className="bg-white rounded-[2rem] border border-border-subtle shadow-soft-md p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-muted-text">
                Application ID: {profile.id}
              </p>
              <h1 className="font-serif text-3xl text-deep-forest mt-1">
                {profile.fullName}
              </h1>
              <p className="text-xs text-[#3F6355] font-semibold mt-0.5">
                {profile.designation} &bull; {profile.city}
                {profile.isRciRegistered && profile.rciNumber
                  ? ` • RCI: ${profile.rciNumber}`
                  : ""}
              </p>
            </div>

            <div>
              {status === "APPROVED" ? (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-status-success border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" />
                  Approved & Publicly Live
                </span>
              ) : status === "NEEDS_MORE_INFO" ? (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-status-warning border border-amber-200">
                  <AlertTriangle className="w-4 h-4" />
                  Action Required — More Info Needed
                </span>
              ) : status === "REJECTED" || status === "SUSPENDED" ? (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-red-50 text-status-danger border border-red-200">
                  <XCircle className="w-4 h-4" />
                  {status === "REJECTED" ? "Application Declined" : "Account Suspended"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-pale-sage text-deep-forest border border-border-soft">
                  <Clock className="w-4 h-4" />
                  {status === "UNDER_REVIEW" ? "Under Admin Review" : "Submitted for Approval"}
                </span>
              )}
            </div>
          </div>

          {/* Step Pipeline */}
          {(status === "SUBMITTED" || status === "UNDER_REVIEW" || status === "APPROVED") && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-border-subtle/70">
              {[
                {
                  title: "1. Application Submitted",
                  desc: "Profile & private credential vault received.",
                  done: true,
                },
                {
                  title: "2. Compliance Review",
                  desc: "Admin verifies degree, ID & RCI register.",
                  done: status === "UNDER_REVIEW" || status === "APPROVED",
                },
                {
                  title: "3. Approved & Bookable",
                  desc: "Full access to Practitioner Dashboard & listing.",
                  done: status === "APPROVED",
                },
              ].map((step) => (
                <div
                  key={step.title}
                  className={`p-4 rounded-2xl border text-xs space-y-1 ${
                    step.done
                      ? "bg-soft-sage/60 border-deep-forest/30 text-deep-forest"
                      : "bg-stone-50 border-border-subtle text-muted-text"
                  }`}
                >
                  <div className="font-semibold flex items-center gap-1.5">
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        step.done ? "text-status-success" : "text-stone-300"
                      }`}
                    />
                    <span>{step.title}</span>
                  </div>
                  <p className="text-[11px]">{step.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* Admin Review Note */}
          {profile.adminReviewNote && (
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 space-y-1">
              <strong className="block text-amber-900">Message from Admin Verification Desk:</strong>
              <p>{profile.adminReviewNote}</p>
            </div>
          )}

          {/* Action based on status */}
          {status === "APPROVED" && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/professional/dashboard">
                <Button variant="primary" size="md" className="rounded-2xl gap-2">
                  <span>Enter Practitioner Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href={`/therapists/${profile.slug}`}>
                <Button variant="outline" size="md" className="rounded-2xl">
                  View Public Profile
                </Button>
              </Link>
            </div>
          )}

          {status === "NEEDS_MORE_INFO" && (
            <form onSubmit={handleResubmit} className="pt-4 border-t border-border-subtle space-y-4">
              <h3 className="font-serif text-xl text-deep-forest">
                Provide Requested Information & Resubmit
              </h3>
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-status-danger">
                  {error}
                </div>
              )}
              <Input
                label="Document Title"
                value={documentTitle}
                onChange={(e) => setDocumentTitle(e.target.value)}
              />
              <label className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-dashed border-deep-forest/30 bg-soft-sage/40 cursor-pointer">
                <div className="flex items-center gap-3">
                  <Upload className="w-5 h-5 text-deep-forest" />
                  <span className="text-xs text-deep-forest font-medium">
                    {additionalFile ? additionalFile.name : "Upload updated credential document (PDF/PNG/JPG)"}
                  </span>
                </div>
                <input
                  type="file"
                  accept=".pdf,image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => setAdditionalFile(e.target.files?.[0] || null)}
                />
              </label>
              <textarea
                rows={3}
                value={resubmitNote}
                onChange={(e) => setResubmitNote(e.target.value)}
                placeholder="Add a note for the reviewing administrator..."
                className="w-full px-4 py-2.5 rounded-2xl bg-white border border-border-subtle text-sm focus:outline-none focus:border-deep-forest"
                required
              />
              <Button type="submit" variant="primary" isLoading={isSubmitting} className="rounded-2xl gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>Resubmit for Admin Review</span>
              </Button>
            </form>
          )}
        </div>

        {/* Uploaded Vault Summary */}
        <div className="bg-white rounded-3xl border border-border-subtle p-6 sm:p-8 space-y-4">
          <h2 className="font-serif text-xl text-deep-forest">
            Submitted Credential Vault
          </h2>
          <div className="space-y-2.5">
            {profile.credentials.map((cred) => (
              <div
                key={cred.id}
                className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-soft-sage/40 border border-border-subtle text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-deep-forest shrink-0" />
                  <div className="min-w-0">
                    <div className="font-semibold text-deep-forest truncate">
                      {cred.title}
                    </div>
                    <div className="text-[11px] text-muted-text">
                      {cred.type} &bull; {cred.fileName}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-border-subtle">
                    {cred.status}
                  </span>
                  <a
                    href={`/api/credentials/${cred.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-deep-forest font-semibold underline"
                  >
                    Preview
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
