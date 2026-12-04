import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import {
  getCustomerComplaints,
  getCustomerDashboardData,
} from "@/services/customer-service";
import { CustomerShell } from "@/components/customer/CustomerShell";
import { ComplaintsClient } from "./ComplaintsClient";

async function ComplaintsContent() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/auth/sign-in");
  if (user.role !== "CUSTOMER") redirect("/professional/dashboard");

  const [complaints, dashboardData] = await Promise.all([
    getCustomerComplaints(user.id),
    getCustomerDashboardData(user.id),
  ]);

  const serializedComplaints = complaints.map((c) => ({
    id: c.id,
    subject: c.subject,
    description: c.description,
    status: c.status,
    resolutionNotes: c.resolutionNote,
    createdAt: c.createdAt,
    booking: c.booking,
  }));

  const serializedBookings = dashboardData.bookings.map((b) => ({
    id: b.id,
    bookingRef: b.bookingRef,
    professionalName: b.professional.fullName,
    scheduledDate: b.scheduledDate,
  }));

  return (
    <CustomerShell userName={user.name}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-deep-forest">Care & Compliance Support</h1>
          <p className="text-xs text-muted-text mt-1">
            Raise a billing, session, or ethical care concern directly with MindMoneySoul administrators.
          </p>
        </div>

        <ComplaintsClient
          initialComplaints={serializedComplaints}
          bookings={serializedBookings}
        />
      </div>
    </CustomerShell>
  );
}

export default function DashboardComplaintsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading support center...</div>}>
      <ComplaintsContent />
    </Suspense>
  );
}
