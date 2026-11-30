import * as React from "react";
import Link from "next/link";
import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Button } from "@/components/ui/Button";
import { TherapistProfileClient } from "./TherapistProfileClient";
import { MOCK_PROFESSIONALS, MOCK_DATA_DISCLAIMER } from "@/data/mock";

export function generateStaticParams() {
  return MOCK_PROFESSIONALS.map((t) => ({
    slug: t.slug,
  }));
}

export default async function TherapistProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const therapist = MOCK_PROFESSIONALS.find((t) => t.slug === slug);

  if (!therapist) {
    return (
      <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
        <EmergencyBanner />
        <Header />
        <main className="flex-1 max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif text-3xl text-deep-forest">
            Practitioner Profile Not Found
          </h1>
          <p className="text-sm text-muted-text">
            The professional you are looking for may have moved or is undergoing annual credential re-verification.
          </p>
          <div className="pt-4">
            <Link href="/find-a-therapist">
              <Button variant="primary">Return to Directory</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink pb-20 sm:pb-0">
      <EmergencyBanner />
      <Header />
      <TherapistProfileClient
        therapist={therapist}
        disclaimer={MOCK_DATA_DISCLAIMER}
      />
      <Footer />
    </div>
  );
}
