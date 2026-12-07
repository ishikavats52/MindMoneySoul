import Link from "next/link";
import { PhoneCall, AlertTriangle } from "lucide-react";

export function EmergencyBanner() {
  return (
    <div className="w-full bg-[#FAF0EC] border-b border-[#F0D5CB] text-[#7A3C2A] text-xs py-2 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
        {/* <div className="flex items-center gap-2 font-medium">
          <AlertTriangle className="w-4 h-4 text-terracotta shrink-0" />
          <span>
            <strong>Immediate Help Notice:</strong> MindMoneySoul is an appointment-based platform, not an emergency response service.
          </span>
        </div> */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-semibold text-deep-forest">
            24/7 National Helpline (Tele-MANAS):
          </span>
          <a
            href="tel:14416"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white text-terracotta-dark font-bold border border-terracotta/30 hover:bg-terracotta-light transition-colors"
          >
            <PhoneCall className="w-3 h-3" />
            14416
          </a>
          <Link
            href="/safety"
            className="underline underline-offset-2 hover:text-deep-forest font-medium"
          >
            More Resources
          </Link>
        </div>
      </div>
    </div>
  );
}
