"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShieldCheck,
  LayoutDashboard,
  UserCheck,
  Users,
  ScrollText,
  LogOut,
  Copy,
  Check,
  ExternalLink,
  Calendar,
  IndianRupee,
  Wallet,
  MessageSquareWarning,
  Settings,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  adminName: string;
  adminRole: string;
  pendingCount?: number;
  webUrl: string;
  children: React.ReactNode;
}

export function AdminShell({
  adminName,
  adminRole,
  pendingCount = 0,
  webUrl,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [copied, setCopied] = React.useState(false);

  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}/login`;
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const navItems = [
    {
      label: "Overview",
      href: "/dashboard",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      label: "Verification Queue",
      href: "/professionals",
      icon: <UserCheck className="w-4 h-4" />,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      label: "Customers",
      href: "/customers",
      icon: <Users className="w-4 h-4" />,
    },
    {
      label: "Bookings",
      href: "/bookings",
      icon: <Calendar className="w-4 h-4" />,
    },
    {
      label: "Finance",
      href: "/payments",
      icon: <IndianRupee className="w-4 h-4" />,
    },
    {
      label: "Settlements",
      href: "/settlements",
      icon: <Wallet className="w-4 h-4" />,
    },
    {
      label: "Complaints",
      href: "/complaints",
      icon: <MessageSquareWarning className="w-4 h-4" />,
    },
    {
      label: "Audit Logs",
      href: "/audit-logs",
      icon: <ScrollText className="w-4 h-4" />,
    },
    {
      label: "Settings",
      href: "/settings",
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7F5] text-ink flex flex-col lg:flex-row">
      <aside className="lg:w-68 bg-[#1A352E] text-stone-200 flex flex-col justify-between p-5 lg:min-h-screen shrink-0">
        <div className="space-y-8">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sage/20 border border-sage/30 flex items-center justify-center text-sage">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-serif text-lg text-warm-ivory font-semibold leading-tight">
                MindMoneySoul
              </div>
              <div className="text-[10px] uppercase tracking-widest text-sage font-semibold">
                Standalone Admin
              </div>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap",
                    active
                      ? "bg-white/15 text-warm-ivory font-semibold shadow-soft-xs"
                      : "text-stone-300 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-terracotta text-white">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block space-y-3 pt-6 border-t border-white/10 text-xs">
          <div className="px-2">
            <div className="font-semibold text-warm-ivory">{adminName}</div>
            <div className="text-[10px] text-sage uppercase tracking-wider">{adminRole}</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-stone-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-border-subtle px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-xs text-muted-text">
            <span className="w-2 h-2 rounded-full bg-status-success" />
            <span>Separate Admin Deployment &bull; Role Verified</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-soft-sage border border-border-subtle text-xs font-semibold text-deep-forest hover:bg-pale-sage transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-status-success" />
                  <span>Copied Admin Link</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Shareable Admin Link</span>
                </>
              )}
            </button>

            {/* <a href={`${webUrl}/find-a-therapist`} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1.5">
                <span>Public Web</span>
                <ExternalLink className="w-3 h-3" />
              </Button>
            </a> */}

            <button
              onClick={handleLogout}
              className="lg:hidden p-2 rounded-xl text-muted-text hover:text-ink"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
