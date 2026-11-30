"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Menu, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Find Support", href: "/find-a-therapist" },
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
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-ink/80">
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
        <div className="hidden sm:flex items-center gap-3">
          <Link href="/auth/sign-in">
            <Button variant="ghost" size="sm">
              Sign In
            </Button>
          </Link>
          <Link href="/find-a-therapist">
            <Button
              variant="outline"
              size="md"
              className="rounded-full px-6 border-deep-forest/40 hover:border-deep-forest text-deep-forest hover:bg-deep-forest hover:text-warm-ivory transition-all shadow-soft-xs"
            >
              Get in touch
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
            <Link
              href="/auth/sign-in"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full"
            >
              <Button variant="outline" className="w-full rounded-2xl">
                Sign In
              </Button>
            </Link>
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
