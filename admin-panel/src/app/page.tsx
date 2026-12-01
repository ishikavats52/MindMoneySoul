import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/session";

async function AdminEntryGate(): Promise<React.ReactNode> {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    redirect("/dashboard");
  }
  redirect("/login");
  return null;
}

export default function AdminHomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#182E28] text-warm-ivory flex items-center justify-center text-sm">
          Verifying administrator session...
        </div>
      }
    >
      <AdminEntryGate />
    </Suspense>
  );
}
