import Link from "next/link";
import { Sparkles, Shield, PhoneCall } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#20342E] text-stone-300 pt-16 pb-12 border-t border-[#2A443C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5 text-white">
              <div className="w-9 h-9 rounded-xl bg-sage/20 border border-sage/30 flex items-center justify-center text-sage">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-serif text-2xl tracking-tight text-warm-ivory">
                MindMoneySoul
              </span>
            </div>
            <p className="text-sm text-stone-400 max-w-sm leading-relaxed">
              A private, compassionate sanctuary connecting individuals across India with verified clinical psychologists and certified counsellors.
            </p>
            <div className="pt-2">
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-stone-300 space-y-1">
                <div className="flex items-center gap-2 font-semibold text-warm-ivory">
                  <Shield className="w-3.5 h-3.5 text-sage" />
                  RCI-Vetted Standards
                </div>
                <p className="text-stone-400">
                  Clinical psychologists on MindMoneySoul are strictly verified against Rehabilitation Council of India registry standards.
                </p>
              </div>
            </div>
          </div>

          {/* Services Column */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wider font-semibold text-stone-400">
              Services
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/counselling-on-call"
                  className="hover:text-warm-ivory transition-colors"
                >
                  Counselling on Call
                </Link>
              </li>
              <li>
                <Link
                  href="/clinical-psychologists"
                  className="hover:text-warm-ivory transition-colors"
                >
                  Clinical Psychology
                </Link>
              </li>
              <li>
                <Link
                  href="/doorstep-consultation"
                  className="hover:text-warm-ivory transition-colors"
                >
                  Doorstep Consultation
                </Link>
              </li>
              <li>
                <Link
                  href="/in-office-consultation"
                  className="hover:text-warm-ivory transition-colors"
                >
                  In-Office Consultations
                </Link>
              </li>
              <li>
                <Link
                  href="/concerns"
                  className="hover:text-warm-ivory transition-colors"
                >
                  Explore Concerns
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals Column */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wider font-semibold text-stone-400">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/find-a-therapist"
                  className="hover:text-warm-ivory transition-colors"
                >
                  Find a Therapist
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/sign-in"
                  className="hover:text-warm-ivory transition-colors"
                >
                  Client Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/professional/register"
                  className="hover:text-warm-ivory transition-colors"
                >
                  For Professionals
                </Link>
              </li>
              <li>
                <Link
                  href="/professional/login"
                  className="hover:text-warm-ivory transition-colors"
                >
                  Practitioner Login
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-warm-ivory transition-colors"
                >
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Crisis & Safety Column */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wider font-semibold text-terracotta">
              Crisis & Helpline
            </h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              If you are in acute crisis, please contact India&apos;s free national helplines immediately:
            </p>
            <div className="space-y-2 text-xs">
              <a
                href="tel:14416"
                className="flex items-center gap-2 p-2 rounded-xl bg-white/5 border border-terracotta/30 text-warm-ivory hover:bg-terracotta/20 transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5 text-terracotta" />
                <span>
                  <strong>Tele-MANAS:</strong> 14416 (24/7 Toll-Free)
                </span>
              </a>
              <a
                href="tel:18005990019"
                className="flex items-center gap-2 p-2 rounded-xl bg-white/5 border border-white/10 text-warm-ivory hover:bg-white/10 transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5 text-sage" />
                <span>
                  <strong>KIRAN:</strong> 1800-599-0019
                </span>
              </a>
            </div>
            <Link
              href="/safety"
              className="inline-block text-xs text-sage hover:underline pt-1"
            >
              View complete crisis safety protocols &rarr;
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>
            &copy; 2026 MindMoneySoul India. All rights reserved. Intermediary platform under IT Act 2000.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-stone-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-stone-300 transition-colors">
              Terms of Intermediary Service
            </Link>
            <Link href="/safety" className="hover:text-stone-300 transition-colors">
              Safety & Crisis Disclaimer
            </Link>
            <Link href="/contact" className="hover:text-stone-300 transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
