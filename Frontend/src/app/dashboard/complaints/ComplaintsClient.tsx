"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, CheckCircle2, AlertCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ComplaintItem {
  id: string;
  subject: string;
  description: string;
  status: string;
  resolutionNotes: string | null;
  createdAt: string;
  booking: { bookingRef: string } | null;
}

interface BookingRefItem {
  id: string;
  bookingRef: string;
  professionalName: string;
  scheduledDate: string;
}

export function ComplaintsClient({
  initialComplaints,
  bookings,
}: {
  initialComplaints: ComplaintItem[];
  bookings: BookingRefItem[];
}) {
  const router = useRouter();
  const [complaints, setComplaints] = React.useState(initialComplaints);
  const [bookingId, setBookingId] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setSubmitting(true);
    try {
      const res = await fetch("/api/customer/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: bookingId || undefined,
          subject,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit support ticket.");
        return;
      }
      setComplaints((prev) => [
        {
          id: data.complaint.id,
          subject: data.complaint.subject,
          description: data.complaint.description,
          status: data.complaint.status,
          resolutionNotes: null,
          createdAt: data.complaint.createdAt,
          booking: bookingId
            ? {
                bookingRef:
                  bookings.find((b) => b.id === bookingId)?.bookingRef || "",
              }
            : null,
        },
        ...prev,
      ]);
      setSubject("");
      setDescription("");
      setBookingId("");
      setSuccess(true);
      router.refresh();
    } catch {
      setError("Network error submitting support ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4 text-xs"
      >
        <div className="flex items-center gap-2 text-deep-forest font-serif text-xl">
          <ShieldAlert className="w-5 h-5 text-terracotta" />
          <h2>Submit a Concern or Support Ticket</h2>
        </div>
        <p className="text-muted-text leading-relaxed">
          Our compliance and care team reviews every concern confidentially within 24 hours.
        </p>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-status-danger flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-status-success flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Support ticket received. An administrator will respond shortly.</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="font-semibold uppercase tracking-wide text-ink/75 block">
            Related Booking (Optional)
          </label>
          <select
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-white"
          >
            <option value="">General Platform Support</option>
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bookingRef} &bull; {b.professionalName} ({b.scheduledDate})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="font-semibold uppercase tracking-wide text-ink/75 block">
            Subject
          </label>
          <input
            type="text"
            required
            minLength={3}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g., Refund status or session feedback"
            className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-semibold uppercase tracking-wide text-ink/75 block">
            Details
          </label>
          <textarea
            required
            minLength={10}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe how our team can help..."
            className="w-full p-3 rounded-xl border border-border-subtle bg-soft-sage/20"
          />
        </div>

        <Button
          type="submit"
          isLoading={submitting}
          className="w-full rounded-xl text-xs gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send to Care Team</span>
        </Button>
      </form>

      <div className="lg:col-span-7 space-y-4">
        <h2 className="font-serif text-xl text-deep-forest">Your Support Tickets</h2>
        {complaints.length === 0 ? (
          <div className="bg-white rounded-3xl border border-border-subtle p-8 text-center text-xs text-muted-text">
            No support tickets submitted yet.
          </div>
        ) : (
          <div className="space-y-3">
            {complaints.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-3xl border border-border-subtle p-5 shadow-soft-xs space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-sm text-deep-forest">{c.subject}</h3>
                    {c.booking?.bookingRef && (
                      <div className="text-[11px] text-muted-text">
                        Booking Ref: {c.booking.bookingRef}
                      </div>
                    )}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-pale-sage text-deep-forest border border-border-subtle">
                    {c.status}
                  </span>
                </div>
                <p className="text-muted-text leading-relaxed">{c.description}</p>
                {c.resolutionNotes && (
                  <div className="p-3 rounded-2xl bg-soft-sage/50 border border-border-subtle text-deep-forest">
                    <strong>Care Team Response:</strong> {c.resolutionNotes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
