import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/session";
import { getAdminAuditLogs } from "@/services/admin-service";
import { AdminShell } from "@/components/AdminShell";

async function AdminAuditLogsContent() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  const logs = await getAdminAuditLogs();

  return (
    <AdminShell adminName={admin.name} adminRole={admin.role} webUrl={webUrl}>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-deep-forest">Privileged Action Audit Logs</h1>
          <p className="text-xs text-muted-text mt-1">
            Immutable history of administrator logins and practitioner verification status transitions.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-border-subtle shadow-soft-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-soft-sage/60 text-deep-forest uppercase text-[10px] tracking-wider border-b border-border-subtle">
                <tr>
                  <th className="px-6 py-3.5">Timestamp</th>
                  <th className="px-6 py-3.5">Actor</th>
                  <th className="px-6 py-3.5">Action</th>
                  <th className="px-6 py-3.5">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-6 py-4 text-muted-text whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="px-6 py-4 font-medium text-deep-forest">{log.actorEmail}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pale-sage text-deep-forest">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-ink/85">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminAuditLogsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7F5] flex items-center justify-center text-sm text-muted-text">
          Loading audit logs...
        </div>
      }
    >
      <AdminAuditLogsContent />
    </Suspense>
  );
}
