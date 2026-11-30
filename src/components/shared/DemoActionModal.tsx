"use client";

import * as React from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Sparkles, Calendar, ShieldCheck, ArrowRight } from "lucide-react";
import Link from "next/link";

interface DemoActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  featureName?: string;
  targetPhase?: string;
  therapistName?: string;
}

export function DemoActionModal({
  isOpen,
  onClose,
  title = "Intentional Interaction Preview",
  featureName = "Booking Flow & Session Scheduler",
  targetPhase = "Phase 4 — Booking Journey & Checkout",
  therapistName,
}: DemoActionModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description="Phase 1 Design & Prototyping Milestone"
      size="md"
    >
      <div className="space-y-4 text-sm text-ink/80 leading-relaxed">
        <div className="p-4 rounded-2xl bg-soft-sage border border-border-subtle space-y-2">
          <div className="flex items-center gap-2 text-deep-forest font-semibold text-sm">
            <Sparkles className="w-4 h-4 text-sage" />
            <span>Interactive Prototype Flow</span>
          </div>
          <p className="text-xs text-muted-text">
            You clicked a real action CTA for:{" "}
            <strong className="text-deep-forest font-semibold">
              {therapistName ? `Session with ${therapistName}` : featureName}
            </strong>
            .
          </p>
          <div className="text-[11px] text-terracotta-dark font-medium bg-terracotta-light/60 p-2.5 rounded-xl border border-terracotta/20">
            Per the approved Blueprint, full 7-step booking calendar integration,
            SMS/OTP verification, and Razorpay checkout will be activated in{" "}
            <strong>{targetPhase}</strong>.
          </div>
        </div>

        <div className="space-y-2 pt-1 text-xs text-muted-text">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-status-success shrink-0" />
            <span>Credentials, fees, and consultation modes shown are strictly data-driven.</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-deep-forest shrink-0" />
            <span>You can explore verified therapist profiles and directory filters right now.</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-4 border-t border-border-subtle/80">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto rounded-xl text-xs"
          >
            Close Preview
          </Button>
          <Link href="/find-a-therapist" onClick={onClose} className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="sm"
              className="w-full sm:w-auto rounded-xl text-xs gap-1.5"
            >
              <span>Explore Directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </Modal>
  );
}
