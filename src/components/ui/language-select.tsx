"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { OutputLanguage } from "@/types/brandrail";

export interface LanguageOption {
  value: OutputLanguage;
  label: string;
}

interface LanguageSelectProps {
  id: string;
  value: OutputLanguage;
  onChange: (value: OutputLanguage) => void;
  options: LanguageOption[];
  menuHeader: string;
  ariaLabel?: string;
}

export function LanguageSelect({
  id,
  value,
  onChange,
  options,
  menuHeader,
  ariaLabel,
}: LanguageSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-10 w-full items-center justify-between gap-2.5 rounded-xl border bg-white px-3.5 text-sm font-medium text-ink transition ${
          open
            ? "border-rail ring-2 ring-rail/25"
            : "border-control hover:border-rail/60"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Globe className="h-4 w-4 shrink-0 text-rail" aria-hidden="true" />
          <span className="truncate">{selectedOption?.label}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted transition-transform duration-150 ${
            open ? "rotate-180 text-ink" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 right-0 top-full z-40 mt-2 min-w-[240px] overflow-hidden rounded-2xl border border-hairline bg-white shadow-[0_12px_32px_rgba(24,24,27,0.10)]"
        >
          <div className="border-b border-hairline px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
            {menuHeader}:
          </div>
          <div className="space-y-0.5 p-1.5">
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    isSelected
                      ? "bg-rail-soft font-semibold text-ink"
                      : "font-normal text-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-rail"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
