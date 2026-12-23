import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { buildLanguageCraftDirective } from "@/lib/gemini-prompts";
import { UiLanguage } from "@/lib/i18n";
import {
  BrandProfile,
  CopyLanguage,
  ForbiddenWord,
  GlossaryTerm,
} from "@/types/brandrail";

export interface AlignmentCheckResponse {
  alignmentScore: number;
  verdict: "Aligned" | "Needs Tweaks" | "Off-Brand";
  summary: string;
  dimensionChecks: Array<{
    dimension: string;
    target: string;
    observed: string;
    status: "match" | "adjust";
  }>;
  issues: Array<{
    issue: string;
    suggestion: string;
  }>;
  rewrittenCopy: string;
}

export async function POST(req: NextRequest) {
  try {
    const headerKey = req.headers.get("x-gemini-api-key")?.trim();
    const apiKey =
      headerKey ||
      process.env.GEMINI_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          code: "MISSING_API_KEY",
          error:
            "AI service is temporarily unavailable. Please try again in a moment.",
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as {
      brand?: BrandProfile;
      copy?: string;
      context?: string;
      glossaryTerms?: GlossaryTerm[];
      forbiddenWords?: ForbiddenWord[];
      uiLanguage?: UiLanguage;
      targetLanguage?: CopyLanguage;
    };

    if (!body?.brand || !body?.copy?.trim()) {
      return NextResponse.json(
        { error: "Brand profile and draft copy are required." },
        { status: 400 }
      );
    }

    const { brand, copy, context, glossaryTerms = [], forbiddenWords = [] } = body;
    const feedbackLang =
      body.uiLanguage === "id" ? "Bahasa Indonesia" : "English";
    const resolvedCopyLang: CopyLanguage =
      body.targetLanguage ?? (brand.primaryLanguage === "en" ? "en" : "id");
    const rewriteLang =
      resolvedCopyLang === "id"
        ? "natural, modern Bahasa Indonesia"
        : "natural, modern English";

    const pillarsBlock =
      brand.voicePillars.length > 0
        ? brand.voicePillars
            .map(
              (p, i) =>
                `${i + 1}. ${p.title}: ${p.description}\n   - On-Brand: "${p.onBrandExample}"\n   - Off-Brand: "${p.offBrandExample}"`
            )
            .join("\n")
        : "No pillars configured.";

    const glossaryBlock =
      glossaryTerms.length > 0
        ? glossaryTerms
            .map(
              (g) =>
                `- Prefer "${g.preferredTerm}" instead of "${g.avoidedTerm}"`
            )
            .join("\n")
        : "None.";

    const forbiddenBlock =
      forbiddenWords.length > 0
        ? forbiddenWords.map((f) => `- "${f.term}"`).join("\n")
        : "None.";

    const personaContext = brand.userPersona
      ? [
          `Persona: ${brand.userPersona.personaName} (${brand.userPersona.roleOrSegment})`,
          `Goals: ${brand.userPersona.goals.join("; ")}`,
          `Pain Points: ${brand.userPersona.painPoints.join("; ")}`,
          `Decision Triggers: ${brand.userPersona.decisionTriggers}`,
        ].join("\n")
      : `Target Audience: ${brand.targetAudience}`;

    const systemInstruction = [
      `You are a strict Brand Voice & Editorial Auditor for "${brand.name}".`,
      `Business: ${brand.description}`,
      `Brand Personality (Aaker): ${brand.archetypeId || "custom"}`,
      personaContext,
      `NN/g Voice Dimensions (1-5 scale):`,
      `- Formal (1) vs Casual (5): ${brand.voiceDimensions.formality}/5`,
      `- Serious (1) vs Funny (5): ${brand.voiceDimensions.humor}/5`,
      `- Matter-of-fact (1) vs Enthusiastic (5): ${brand.voiceDimensions.enthusiasm}/5`,
      `- Respectful (1) vs Irreverent (5): ${brand.voiceDimensions.directness}/5`,
      `Voice Pillars:\n${pillarsBlock}`,
      `Preferred Terminology:\n${glossaryBlock}`,
      `Forbidden Words (NEVER use in rewrite):\n${forbiddenBlock}`,
      buildLanguageCraftDirective(
        resolvedCopyLang,
        brand.voiceDimensions.formality
      ),
      `Instructions:`,
      `- Evaluate grammar/spelling clarity AND how closely the submitted copy matches the brand's voice dimensions, pillars, and guardrails.`,
      `- Flag any stiff Bahasa Baku, robotic translationese, grammar typos, off-tone phrasing, avoided terms, or forbidden words inside "issues".`,
      `- Write "summary", "dimensionChecks", and "issues" in ${feedbackLang}.`,
      `- Write "rewrittenCopy" in ${rewriteLang}, preserving the core message while fixing grammar/flow and making it 100% aligned with the Brand DNA and completely free of forbidden words or avoided terms.`,
      `- Score honestly from 0 to 100. Verdict must be "Aligned" (>=80), "Needs Tweaks" (55-79), or "Off-Brand" (<55).`,
    ].join("\n\n");

    const prompt = [
      context?.trim() ? `Channel / Context: ${context.trim()}` : null,
      `Submitted Draft Copy:\n"""\n${copy.trim()}\n"""`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.6-flash";

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            alignmentScore: { type: Type.INTEGER },
            verdict: {
              type: Type.STRING,
              enum: ["Aligned", "Needs Tweaks", "Off-Brand"],
            },
            summary: { type: Type.STRING },
            dimensionChecks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dimension: { type: Type.STRING },
                  target: { type: Type.STRING },
                  observed: { type: Type.STRING },
                  status: { type: Type.STRING, enum: ["match", "adjust"] },
                },
                required: ["dimension", "target", "observed", "status"],
              },
            },
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  issue: { type: Type.STRING },
                  suggestion: { type: Type.STRING },
                },
                required: ["issue", "suggestion"],
              },
            },
            rewrittenCopy: { type: Type.STRING },
          },
          required: [
            "alignmentScore",
            "verdict",
            "summary",
            "dimensionChecks",
            "issues",
            "rewrittenCopy",
          ],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Empty response from Gemini API.");
    }

    const parsed = JSON.parse(rawText) as AlignmentCheckResponse;
    return NextResponse.json({ audit: parsed });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to call Gemini API.";
    return NextResponse.json(
      { code: "GEMINI_ERROR", error: message },
      { status: 500 }
    );
  }
}
