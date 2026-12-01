import { AuthSanctuaryShell } from "@/components/auth/AuthSanctuaryShell";
import { CustomerAuthForm } from "@/components/auth/CustomerAuthForm";

export default function CustomerSignInPage() {
  return (
    <AuthSanctuaryShell
      portal="customer"
      mode="sign-in"
      headline="A calm space waiting whenever you need it."
      subheadline="Sign in with a 6-digit verification code sent to your mobile number or email."
    >
      <CustomerAuthForm mode="sign-in" />
    </AuthSanctuaryShell>
  );
}
