import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { MatchWizardClient } from "./MatchWizardClient";

export default function MatchPage() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      <EmergencyBanner />
      <Header />
      <main className="flex-1">
        <MatchWizardClient />
      </main>
      <Footer />
    </div>
  );
}
