import { AuthSanctuaryShell } from "@/components/auth/AuthSanctuaryShell";
import { CustomerAuthForm } from "@/components/auth/CustomerAuthForm";

export default function CustomerSignUpPage() {
  return (
    <AuthSanctuaryShell
      portal="customer"
      mode="sign-up"
      headline="Begin gently, in complete privacy."
      subheadline="Create your account using simple OTP verification. We collect only the minimum details needed to support your sessions."
    >
      <CustomerAuthForm mode="sign-up" />
    </AuthSanctuaryShell>
  );
}
