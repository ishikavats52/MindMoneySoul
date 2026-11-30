"use client";

import * as React from "react";
import { FAQItem } from "@/types";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function FaqAccordion({ items }: { items: FAQItem[] }) {
  const [openIds, setOpenIds] = React.useState<string[]>([items[0]?.id || ""]);

  const toggle = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <div
            key={item.id}
            className={cn(
              "rounded-2xl border transition-all duration-200 overflow-hidden",
              isOpen
                ? "bg-white border-deep-forest/30 shadow-soft-sm"
                : "bg-white/80 border-border-subtle hover:border-border-subtle hover:bg-white"
            )}
          >
            <button
              onClick={() => toggle(item.id)}
              className="w-full text-left px-6 py-4.5 flex items-center justify-between gap-4 font-serif text-base sm:text-lg text-deep-forest font-medium focus:outline-none"
              aria-expanded={isOpen}
            >
              <span>{item.question}</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 text-muted-text shrink-0 transition-transform duration-200",
                  isOpen && "rotate-180 text-deep-forest"
                )}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-muted-text leading-relaxed border-t border-border-subtle/40">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
