"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sparkles,
  LayoutDashboard,
  Calendar,
  SlidersHorizontal,
  User,
  CreditCard,
  ShieldAlert,
  LogOut,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function CustomerShell({
  userName,
  children,
}: {
  userName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const navItems = [
    { label: "Overview", href: "/dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: "Appointments", href: "/dashboard/appointments", icon: <Calendar className="w-4 h-4" /> },
    { label: "Match Quiz", href: "/match", icon: <Sparkles className="w-4 h-4" /> },
    { label: "Preferences", href: "/dashboard/preferences", icon: <SlidersHorizontal className="w-4 h-4" /> },
    { label: "Profile", href: "/dashboard/profile", icon: <User className="w-4 h-4" /> },
    { label: "Payments", href: "/dashboard/payments", icon: <CreditCard className="w-4 h-4" /> },
    { label: "Support", href: "/dashboard/complaints", icon: <ShieldAlert className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-warm-ivory text-ink flex flex-col">
      <header className="sticky top-0 z-30 bg-warm-ivory/95 backdrop-blur-md border-b border-border-subtle px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 text-deep-forest">
          <div className="w-9 h-9 rounded-xl bg-deep-forest text-warm-ivory flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-sage" />
          </div>
          <div>
            <div className="font-serif text-lg font-bold leading-tight">MindMoneySoul</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-text font-semibold">
              Client Sanctuary
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors",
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
          <Link href="/find-a-therapist">
            <Button variant="primary" size="sm" className="rounded-xl text-xs gap-1.5">
              <Search className="w-3.5 h-3.5" />
              <span>Find Support</span>
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-xs gap-1">
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out ({userName.split(" ")[0]})</span>
          </Button>
        </div>
      </header>

      {/* Mobile Nav Strip */}
      <div className="md:hidden flex items-center gap-2 overflow-x-auto px-4 py-2.5 border-b border-border-subtle bg-white">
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

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <footer className="border-t border-border-subtle bg-white/60 py-4 px-6 text-center text-xs text-muted-text">
        <span className="inline-flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-terracotta" />
          Not an emergency service. For 24/7 crisis support in India, call Tele-MANAS at{" "}
          <a href="tel:14416" className="font-bold text-deep-forest underline">
            14416
          </a>
          .
        </span>
      </footer>
    </div>
  );
}
