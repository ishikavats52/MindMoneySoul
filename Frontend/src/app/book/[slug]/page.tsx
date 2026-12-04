import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Button } from "@/components/ui/Button";
import { getAuthenticatedUser } from "@/lib/session";
import { getApprovedPublicProfessionalBySlug } from "@/services/professional-service";
import { BookingWizardClient } from "./BookingWizardClient";

async function BookPageContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { slug } = await params;
  const { mode } = await searchParams;
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect(`/auth/sign-in?next=/book/${slug}`);
  }
  if (user.role !== "CUSTOMER") {
    redirect("/professional/dashboard");
  }

  const therapist = await getApprovedPublicProfessionalBySlug(slug);
  if (!therapist) {
    return (
      <main className="flex-1 max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl text-deep-forest">Practitioner Unavailable</h1>
        <p className="text-xs sm:text-sm text-muted-text">
          This practitioner profile is not currently available for booking.
        </p>
        <Link href="/find-a-therapist">
          <Button variant="primary" className="rounded-xl text-xs">
            Return to Directory
          </Button>
        </Link>
      </main>
    );
  }

  const d = new Date();
  d.setDate(d.getDate() + 1);
  const defaultDate = d.toISOString().slice(0, 10);

  return (
    <BookingWizardClient
      therapist={therapist}
      customerName={user.name}
      customerEmail={user.email || user.phone || "Client"}
      initialMode={mode}
      defaultDate={defaultDate}
    />
  );
}

export default function BookTherapistPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      <EmergencyBanner />
      <Header />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="p-16 text-center text-sm text-muted-text">
              Preparing calm booking checkout...
            </div>
          }
        >
          <BookPageContent params={params} searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
