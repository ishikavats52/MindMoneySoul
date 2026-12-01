import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { CustomerShell } from "@/components/customer/CustomerShell";
import { OnboardingClient } from "@/app/onboarding/OnboardingClient";

async function PreferencesContent() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/auth/sign-in");
  if (user.role !== "CUSTOMER") redirect("/professional/dashboard");

  return (
    <CustomerShell userName={user.name}>
      <div className="max-w-3xl mx-auto">
        <OnboardingClient
          initialName={user.name}
          initialLanguage={user.customerProfile?.preferredLanguage || "English"}
          initialCity={user.customerProfile?.city}
        />
      </div>
    </CustomerShell>
  );
}

export default function DashboardPreferencesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading preferences...</div>}>
      <PreferencesContent />
    </Suspense>
  );
}
