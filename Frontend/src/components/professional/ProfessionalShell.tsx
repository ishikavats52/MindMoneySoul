"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sparkles,
  LayoutDashboard,
  Calendar,
  Clock,
  Briefcase,
  UserCheck,
  FileCheck2,
  Wallet,
  Settings,
  ExternalLink,
  LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function ProfessionalShell({
  fullName,
  slug,
  children,
}: {
  fullName: string;
  slug: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/professional/login");
    router.refresh();
  };

  const navItems = [
    { label: "Dashboard", href: "/professional/dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: "Appointments", href: "/professional/appointments", icon: <Calendar className="w-4 h-4" /> },
    { label: "Availability", href: "/professional/availability", icon: <Clock className="w-4 h-4" /> },
    { label: "Services", href: "/professional/services", icon: <Briefcase className="w-4 h-4" /> },
    { label: "Profile", href: "/professional/profile", icon: <UserCheck className="w-4 h-4" /> },
    { label: "Credentials", href: "/professional/credentials", icon: <FileCheck2 className="w-4 h-4" /> },
    { label: "Earnings", href: "/professional/earnings", icon: <Wallet className="w-4 h-4" /> },
    { label: "Settings", href: "/professional/settings", icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-warm-ivory text-ink flex flex-col">
      <header className="sticky top-0 z-30 px-4 sm:px-8 py-4 border-b border-border-subtle bg-white/95 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <Link href="/professional/dashboard" className="flex items-center gap-2 text-deep-forest">
          <div className="w-9 h-9 rounded-xl bg-deep-forest text-warm-ivory flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-sage" />
          </div>
          <div>
            <div className="font-serif text-lg font-bold leading-tight">MindMoneySoul</div>
            <div className="text-[10px] uppercase tracking-widest text-status-success font-bold">
              Verified Practitioner
            </div>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-1">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/professional/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors",
                  active
                    ? "bg-pale-sage text-deep-forest font-semibold"
                    : "text-muted-text hover:text-deep-forest hover:bg-soft-sage/50"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link href={`/therapists/${slug}`}>
            <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1.5">
              <span>Public Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-xs">
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out ({fullName.split(" ")[0]})</span>
          </Button>
        </div>
      </header>

      <div className="xl:hidden flex items-center gap-2 overflow-x-auto px-4 py-2.5 border-b border-border-subtle bg-white">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs whitespace-nowrap border",
                active
                  ? "bg-deep-forest text-warm-ivory border-deep-forest"
                  : "bg-soft-sage/40 text-ink border-border-subtle"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}
