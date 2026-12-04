import "server-only";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { getProfessionalPortalData } from "@/services/professional-service";

export async function requireApprovedProfessionalPortal() {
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

  if (profile.verificationStatus !== "APPROVED") {
    redirect("/professional/application-status");
  }

  return { user, profile };
}
