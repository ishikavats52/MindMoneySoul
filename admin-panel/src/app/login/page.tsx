import { AdminLoginClient } from "./AdminLoginClient";

export default function AdminLoginPage() {
  const isDev = process.env.NODE_ENV !== "production";
  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  return <AdminLoginClient isDev={isDev} webUrl={webUrl} />;
}
