import * as React from "react";
import { connection } from "next/server";
import Link from "next/link";
import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Button } from "@/components/ui/Button";
import { TherapistProfileClient } from "./TherapistProfileClient";
import { getApprovedPublicProfessionalBySlug } from "@/services/professional-service";
import { MOCK_DATA_DISCLAIMER } from "@/data/mock";

async function TherapistProfileLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const therapist = await getApprovedPublicProfessionalBySlug(slug);

  if (!therapist) {
    return (
      <main className="flex-1 max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl text-deep-forest">
          Practitioner Profile Not Found
        </h1>
        <p className="text-sm text-muted-text">
          The professional you are looking for is not publicly listed yet or is undergoing verification.
        </p>
        <div className="pt-4">
          <Link href="/find-a-therapist">
            <Button variant="primary">Return to Directory</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <TherapistProfileClient
      therapist={therapist}
      disclaimer={MOCK_DATA_DISCLAIMER}
    />
  );
}

export default function TherapistProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink pb-20 sm:pb-0">
      <EmergencyBanner />
      <Header />
      <React.Suspense
        fallback={
          <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-muted-text">
            Loading verified practitioner profile...
          </div>
        }
      >
        <TherapistProfileLoader params={params} />
      </React.Suspense>
      <Footer />
    </div>
  );
}
