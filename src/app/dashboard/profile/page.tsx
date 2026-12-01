import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { CustomerShell } from "@/components/customer/CustomerShell";
import { ShieldCheck } from "lucide-react";

async function ProfileContent() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/auth/sign-in");

  return (
    <CustomerShell userName={user.name}>
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-border-subtle p-6 sm:p-8 space-y-5">
        <h1 className="font-serif text-3xl text-deep-forest">Account Profile</h1>
        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle flex justify-between">
            <span className="text-muted-text">Name</span>
            <strong className="text-deep-forest">{user.name}</strong>
          </div>
          <div className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle flex justify-between">
            <span className="text-muted-text">Verified Contact</span>
            <strong className="text-deep-forest">{user.phone || user.email}</strong>
          </div>
          <div className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle flex justify-between">
            <span className="text-muted-text">Timezone</span>
            <strong className="text-deep-forest">{user.customerProfile?.timezone || "Asia/Kolkata"}</strong>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-text pt-2">
          <ShieldCheck className="w-4 h-4 text-status-success" />
          <span>OTP-verified customer account protected under DPDP Act 2023.</span>
        </div>
      </div>
    </CustomerShell>
  );
}

export default function DashboardProfilePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading profile...</div>}>
      <ProfileContent />
    </Suspense>
  );
}
