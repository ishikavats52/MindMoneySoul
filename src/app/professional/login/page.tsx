import { ProfessionalLoginForm } from "./ProfessionalLoginForm";

export default function ProfessionalLoginPage() {
  const isDev = process.env.NODE_ENV !== "production";
  return <ProfessionalLoginForm isDev={isDev} />;
}
