import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { CustomerShell } from "@/components/customer/CustomerShell";
import { CreditCard } from "lucide-react";

async function PaymentsContent() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/auth/sign-in");

  return (
    <CustomerShell userName={user.name}>
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-border-subtle p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-pale-sage text-deep-forest flex items-center justify-center mx-auto">
          <CreditCard className="w-6 h-6" />
        </div>
        <h1 className="font-serif text-3xl text-deep-forest">Payments & Receipts</h1>
        <p className="text-xs sm:text-sm text-muted-text leading-relaxed">
          Online UPI, card, and net-banking checkout via Razorpay (with automated invoices and refund tracking) will be activated in the Payments phase.
        </p>
      </div>
    </CustomerShell>
  );
}

export default function DashboardPaymentsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading payments...</div>}>
      <PaymentsContent />
    </Suspense>
  );
}
