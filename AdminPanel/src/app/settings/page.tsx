import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Settings, ShieldCheck, Database } from "lucide-react";
import { getAuthenticatedAdmin } from "@/lib/session";
import { getAdminOverviewData } from "@/services/admin-service";
import { AdminShell } from "@/components/AdminShell";

async function AdminSettingsContent() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  const overview = await getAdminOverviewData();
  const tableName = process.env.DYNAMODB_TABLE_NAME || "MindMoneySoul";
  const bucketName = process.env.AWS_S3_BUCKET || "Local Fallback (set AWS_S3_BUCKET)";

  return (
    <AdminShell
      adminName={admin.name}
      adminRole={admin.role}
      pendingCount={overview.metrics.pendingQueueCount}
      webUrl={webUrl}
    >
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center gap-2 font-serif text-3xl text-deep-forest">
          <Settings className="w-6 h-6" />
          <h1>Platform Governance & Settings</h1>
        </div>

        <div className="bg-white rounded-3xl border border-border-subtle p-6 sm:p-8 shadow-soft-xs space-y-4 text-xs">
          <div className="flex items-center justify-between py-2.5 border-b border-border-subtle">
            <span className="text-muted-text">Signed-in Administrator</span>
            <strong className="text-deep-forest">
              {admin.name} ({admin.email})
            </strong>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-border-subtle">
            <span className="text-muted-text">Active Role</span>
            <strong className="text-deep-forest">{admin.role}</strong>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-border-subtle">
            <span className="text-muted-text flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" />
              <span>Database Storage</span>
            </span>
            <strong className="text-deep-forest">
              AWS DynamoDB ({tableName})
            </strong>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-border-subtle">
            <span className="text-muted-text">Media & Credential Bucket</span>
            <strong className="text-deep-forest">AWS S3 ({bucketName})</strong>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-border-subtle">
            <span className="text-muted-text">Public Frontend Origin</span>
            <strong className="text-deep-forest">{webUrl}</strong>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="text-muted-text">Audit Logging & Credential Security</span>
            <span className="inline-flex items-center gap-1 text-status-success font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Enforced (Private S3 Vault + Audit Trail)</span>
            </span>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading settings...</div>}>
      <AdminSettingsContent />
    </Suspense>
  );
}
