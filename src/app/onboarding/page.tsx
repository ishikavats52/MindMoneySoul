import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { OnboardingClient } from "./OnboardingClient";

async function OnboardingGate() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/auth/sign-in");
  }
  if (user.role !== "CUSTOMER") {
    redirect("/professional/dashboard");
  }

  return (
    <OnboardingClient
      initialName={user.name}
      initialLanguage={user.customerProfile?.preferredLanguage || "English"}
      initialCity={user.customerProfile?.city}
    />
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-warm-ivory flex items-center justify-center text-sm text-muted-text">
          Preparing your sanctuary...
        </div>
      }
    >
      <OnboardingGate />
    </Suspense>
  );
}
