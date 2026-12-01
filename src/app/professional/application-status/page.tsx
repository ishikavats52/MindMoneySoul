import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { getProfessionalPortalData } from "@/services/professional-service";
import { ApplicationStatusClient } from "./ApplicationStatusClient";

async function ApplicationStatusGate() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/professional/login");
  }
  if (user.role !== "PROFESSIONAL") {
    redirect("/dashboard");
  }

  const profile = await getProfessionalPortalData(user.id);
  if (!profile) {
    redirect("/professional/register");
  }

  return (
    <ApplicationStatusClient
      profile={{
        id: profile.id,
        slug: profile.slug,
        fullName: profile.fullName,
        designation: profile.designation,
        city: profile.city,
        verificationStatus: profile.verificationStatus,
        adminReviewNote: profile.adminReviewNote,
        isRciRegistered: profile.isRciRegistered,
        rciNumber: profile.rciNumber,
        credentials: profile.credentials.map((c) => ({
          id: c.id,
          type: c.type,
          title: c.title,
          fileName: c.fileName,
          status: c.status,
        })),
      }}
    />
  );
}

export default function ProfessionalApplicationStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-warm-ivory flex items-center justify-center text-sm text-muted-text">
          Checking verification status...
        </div>
      }
    >
      <ApplicationStatusGate />
    </Suspense>
  );
}
