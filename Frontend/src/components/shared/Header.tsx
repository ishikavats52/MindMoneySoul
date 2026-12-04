"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Menu, X, Sparkles, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ActiveUserSummary {
  id: string;
  name: string;
  role: "CUSTOMER" | "PROFESSIONAL";
  professionalProfile?: { verificationStatus: string } | null;
}

function HeaderInner() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [activeUser, setActiveUser] = React.useState<ActiveUserSummary | null>(null);

  React.useEffect(() => {
    let mounted = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data?.user) {
          setActiveUser(data.user);
        }
      })
      .catch(() => { });
    return () => {
      mounted = false;
    };
  }, [pathname]);

  const dashboardHref =
    activeUser?.role === "PROFESSIONAL"
      ? activeUser.professionalProfile?.verificationStatus === "APPROVED"
        ? "/professional/dashboard"
        : "/professional/application-status"
      : "/dashboard";

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Find Support", href: "/find-a-therapist" },
    { label: "Match Quiz", href: "/match" },
    { label: "Services", href: "/#services" },
    { label: "Concerns", href: "/concerns" },
    { label: "About", href: "/about" },
    { label: "FAQ", href: "/faq" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-warm-ivory/90 backdrop-blur-md border-b border-border-subtle/60 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-deep-forest group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-2xl bg-deep-forest text-warm-ivory flex items-center justify-center shadow-soft-sm group-hover:bg-deep-forest-dark transition-colors">
            <Sparkles className="w-5 h-5 text-sage" />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-deep-forest">
              MindMoneySoul
            </span>
            <span className="text-[10px] tracking-widest uppercase font-semibold text-muted-text -mt-1">
              Therapy & Care India
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink/80">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "hover:text-deep-forest transition-colors py-1 relative",
                  isActive && "text-deep-forest font-semibold"
                )}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-deep-forest rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-2.5">
          {activeUser ? (
            <Link href={dashboardHref}>
              <Button variant="secondary" size="sm" className="rounded-full gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-status-success" />
                <span>{activeUser.name.split(" ")[0]}&apos;s Portal</span>
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/auth/sign-in">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/professional/register">
                <Button variant="secondary" size="sm" className="rounded-full px-4 text-xs">
                  For Psychologists
                </Button>
              </Link>
            </>
          )}
          <Link href="/find-a-therapist">
            <Button
              variant="outline"
              size="md"
              className="rounded-full px-5 border-deep-forest/40 hover:border-deep-forest text-deep-forest hover:bg-deep-forest hover:text-warm-ivory transition-all shadow-soft-xs"
            >
              Find Support
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-xl text-deep-forest hover:bg-pale-sage/60"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-warm-ivory border-b border-border-subtle px-6 py-6 space-y-4 shadow-soft-lg animate-in slide-in-from-top-2">
          <div className="flex flex-col space-y-3 font-medium text-ink">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-xl hover:bg-pale-sage/50 text-base"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="pt-4 border-t border-border-subtle flex flex-col gap-2.5">
            {activeUser ? (
              <Link
                href={dashboardHref}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full"
              >
                <Button variant="secondary" className="w-full rounded-2xl">
                  Go to {activeUser.name.split(" ")[0]}&apos;s Portal
                </Button>
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/sign-in"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button variant="outline" className="w-full rounded-2xl">
                    Client Sign In (OTP)
                  </Button>
                </Link>
                <Link
                  href="/professional/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button variant="secondary" className="w-full rounded-2xl">
                    Psychologist Registration
                  </Button>
                </Link>
              </>
            )}
            <Link
              href="/find-a-therapist"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full"
            >
              <Button variant="primary" className="w-full rounded-2xl">
                Find the Right Support
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function Header() {
  return (
    <React.Suspense
      fallback={
        <header className="sticky top-0 z-40 w-full h-20 bg-warm-ivory/90 backdrop-blur-md border-b border-border-subtle/60" />
      }
    >
      <HeaderInner />
    </React.Suspense>
  );
}
