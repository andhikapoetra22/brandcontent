"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  GuardrailViolation,
  segmentTextWithViolations,
} from "@/lib/guardrail-scanner";

interface HighlightedTextProps {
  text: string;
  violations: GuardrailViolation[];
  className?: string;
}

function ViolationToken({
  text,
  violation,
}: {
  text: string;
  violation: GuardrailViolation;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const isAvoidedTerm = violation.ruleType === "avoided_term";

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const badgeStyles = isAvoidedTerm
    ? "border-amber-600 bg-amber-100 text-amber-950"
    : "border-red-600 bg-red-100 text-red-950";

  return (
    <span ref={containerRef} className="relative mx-0.5 inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        aria-expanded={open}
        className={`rounded border-b-2 px-1 py-0.5 font-medium ${badgeStyles}`}
      >
        {text}
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute left-0 top-full z-30 mt-2 w-64 max-w-[80vw] rounded-lg border border-gray-800 bg-gray-950 p-2.5 text-left text-xs font-normal text-white shadow-xl"
        >
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-gray-300">
            {isAvoidedTerm ? "Avoided Glossary Term" : "Forbidden Word"}
          </span>
          {violation.replacement ? (
            <span className="mt-1 block text-emerald-300">
              Ganti dengan:{" "}
              <strong className="font-semibold">
                &ldquo;{violation.replacement}&rdquo;
              </strong>
            </span>
          ) : (
            <span className="mt-1 block text-red-300">
              Kata dilarang: hapus atau ubah frasa
            </span>
          )}
          <span className="mt-1 block text-[11px] leading-snug text-gray-200">
            {violation.reasonOrNote}
          </span>
        </span>
      )}
    </span>
  );
}

export function HighlightedText({
  text,
  violations,
  className = "",
}: HighlightedTextProps) {
  const segments = segmentTextWithViolations(text, violations);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (!seg.violation) {
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        }
        return (
          <ViolationToken
            key={idx}
            text={seg.text}
            violation={seg.violation}
          />
        );
      })}
    </span>
  );
}
