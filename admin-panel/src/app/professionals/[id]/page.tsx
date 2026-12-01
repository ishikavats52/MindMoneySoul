import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/session";
import { getAdminProfessionalDetail } from "@/services/admin-service";
import { AdminShell } from "@/components/AdminShell";
import { AdminProfessionalReviewClient } from "./AdminProfessionalReviewClient";

function parseArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function AdminProfessionalDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  const { id } = await params;
  const profile = await getAdminProfessionalDetail(id);
  if (!profile) notFound();

  return (
    <AdminShell adminName={admin.name} adminRole={admin.role} webUrl={webUrl}>
      <AdminProfessionalReviewClient
        webUrl={webUrl}
        profile={{
          id: profile.id,
          slug: profile.slug,
          fullName: profile.fullName,
          designation: profile.designation,
          experienceYears: profile.experienceYears,
          qualificationSummary: profile.qualificationSummary,
          bio: profile.bio,
          therapeuticApproach: profile.therapeuticApproach,
          languages: parseArray(profile.languages),
          specialties: parseArray(profile.specialties),
          city: profile.city,
          officeAddress: profile.officeAddress,
          privateHomeAddress: profile.privateHomeAddress,
          isRciRegistered: profile.isRciRegistered,
          rciNumber: profile.rciNumber,
          startingFeeInINR: profile.startingFeeInINR,
          verificationStatus: profile.verificationStatus,
          adminReviewNote: profile.adminReviewNote,
          email: profile.user.email,
          phone: profile.user.phone,
          credentials: profile.credentials.map((c) => ({
            id: c.id,
            type: c.type,
            title: c.title,
            registrationNumber: c.registrationNumber,
            fileName: c.fileName,
            fileSizeBytes: c.fileSizeBytes,
            status: c.status,
          })),
          services: profile.services.map((s) => ({
            id: s.id,
            mode: s.mode,
            title: s.title,
            feeInINR: s.feeInINR,
            durationMinutes: s.durationMinutes,
          })),
        }}
      />
    </AdminShell>
  );
}

export default function AdminProfessionalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7F5] flex items-center justify-center text-sm text-muted-text">
          Loading applicant file...
        </div>
      }
    >
      <AdminProfessionalDetailContent params={params} />
    </Suspense>
  );
}
