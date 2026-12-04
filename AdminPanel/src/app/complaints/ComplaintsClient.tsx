"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MessageSquareWarning, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ComplaintRow {
  id: string;
  subject: string;
  description: string;
  status: string;
  resolutionNote: string | null;
  reporterName: string;
  reporterEmail: string | null;
  bookingRef: string | null;
}

export function ComplaintsClient({
  initialComplaints,
}: {
  initialComplaints: ComplaintRow[];
}) {
  const router = useRouter();
  const [complaints, setComplaints] = React.useState(initialComplaints);
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleResolve = async (
    id: string,
    status: "IN_REVIEW" | "RESOLVED"
  ) => {
    setError(null);
    const resolutionNote =
      notes[id] || "Reviewed and addressed by MindMoneySoul compliance team.";
    setBusyId(id);
    try {
      const res = await fetch(`/api/complaints/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, resolutionNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update complaint.");
        return;
      }
      setComplaints((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status, resolutionNote } : c))
      );
      router.refresh();
    } catch {
      setError("Network error while updating ticket.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-status-danger flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {complaints.length === 0 ? (
        <div className="bg-white rounded-3xl border border-border-subtle p-10 text-center text-xs text-muted-text">
          No customer or practitioner complaints open.
        </div>
      ) : (
        complaints.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <MessageSquareWarning className="w-4 h-4 text-terracotta" />
                  <strong className="text-sm text-deep-forest">{c.subject}</strong>
                </div>
                <div className="text-muted-text mt-0.5">
                  Reporter: {c.reporterName} ({c.reporterEmail || "no email"})
                  {c.bookingRef ? ` • Ref: ${c.bookingRef}` : ""}
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pale-sage text-deep-forest border border-border-subtle">
                {c.status}
              </span>
            </div>

            <p className="text-ink/85 leading-relaxed">{c.description}</p>

            {c.resolutionNote && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-deep-forest flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                <span>{c.resolutionNote}</span>
              </div>
            )}

            {c.status !== "RESOLVED" && (
              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={notes[c.id] || ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [c.id]: e.target.value }))
                  }
                  placeholder="Enter admin resolution note..."
                  className="flex-1 h-9 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
                />
                <Button
                  size="sm"
                  variant="outline"
                  isLoading={busyId === c.id}
                  onClick={() => handleResolve(c.id, "IN_REVIEW")}
                  className="rounded-xl text-xs"
                >
                  Mark In Review
                </Button>
                <Button
                  size="sm"
                  isLoading={busyId === c.id}
                  onClick={() => handleResolve(c.id, "RESOLVED")}
                  className="rounded-xl text-xs"
                >
                  Resolve Ticket
                </Button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
