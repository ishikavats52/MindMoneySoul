import { Suspense } from "react";
import { connection } from "next/server";
import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { getApprovedPublicProfessionals } from "@/services/professional-service";
import { FindTherapistClient } from "./FindTherapistClient";

async function LiveDirectoryLoader() {
  await connection();
  const professionals = await getApprovedPublicProfessionals();
  return <FindTherapistClient professionals={professionals} />;
}

export default function FindTherapistPage() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      <EmergencyBanner />
      <Header />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-muted-text">
            Loading verified practitioners...
          </div>
        }
      >
        <LiveDirectoryLoader />
      </Suspense>
      <Footer />
    </div>
  );
}
