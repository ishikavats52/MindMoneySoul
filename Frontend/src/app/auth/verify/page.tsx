import { Suspense } from "react";
import { AuthSanctuaryShell } from "@/components/auth/AuthSanctuaryShell";
import { CustomerAuthForm } from "@/components/auth/CustomerAuthForm";

export default function CustomerVerifyPage() {
  return (
    <AuthSanctuaryShell
      portal="customer"
      mode="sign-in"
      headline="Quick verification for your privacy."
      subheadline="Enter your mobile number or email to receive and confirm your one-time passcode."
    >
      <Suspense fallback={<div className="p-6 text-sm text-muted-text">Loading verification...</div>}>
        <CustomerAuthForm mode="sign-in" />
      </Suspense>
    </AuthSanctuaryShell>
  );
}
