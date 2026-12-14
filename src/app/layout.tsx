import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import { AppShell } from "@/components/layout/app-shell";
import { BrandRailProvider } from "@/context/brandrail-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "BrandRail | Brand Voice Guardrail, Glossary & Content Studio",
  description:
    "Define your Brand DNA, enforce terminology guardrails, and generate consistent on-brand content across every channel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="font-sans text-[14px] leading-relaxed antialiased">
        <BrandRailProvider>
          <AppShell>{children}</AppShell>
        </BrandRailProvider>
      </body>
    </html>
  );
}
