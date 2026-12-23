import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import {
  ArchetypeId,
  CopyLanguage,
  OutputLanguage,
  UserPersona,
  VoiceDimensions,
} from "@/types/brandrail";

export interface ImportedBrandGuidelines {
  name: string;
  description: string;
  targetAudience: string;
  primaryLanguage: OutputLanguage;
  archetypeId: ArchetypeId;
  voiceDimensions: VoiceDimensions;
  userPersona: UserPersona;
  voicePillars: Array<{
    title: string;
    description: string;
    onBrandExample: string;
    offBrandExample: string;
  }>;
  glossaryTerms: Array<{
    preferredTerm: string;
    avoidedTerm: string;
    contextNote: string;
    language: CopyLanguage;
  }>;
  keyMessages: Array<{
    title: string;
    detail: string;
    language: CopyLanguage;
  }>;
  forbiddenWords: Array<{
    term: string;
    reason: string;
    language: CopyLanguage;
  }>;
  extractionSummary: string;
}

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB

function clampScore(val: unknown): number {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return 3;
  return Math.max(1, Math.min(5, n));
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

    const contentType = req.headers.get("content-type") ?? "";
    let pastedText = "";
    let uiLanguage: "id" | "en" = "id";
    let pdfBase64: string | null = null;
    let uploadedText = "";
    let fileName = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      pastedText = String(formData.get("pastedText") ?? "").trim();
      uiLanguage = formData.get("uiLanguage") === "en" ? "en" : "id";
      const file = formData.get("file");

      if (file instanceof File && file.size > 0) {
        if (file.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            {
              error:
                uiLanguage === "id"
                  ? "Ukuran file maksimal 8 MB."
                  : "File size must be 8 MB or smaller.",
            },
            { status: 400 }
          );
        }

        fileName = file.name;
        const lower = file.name.toLowerCase();
        const arrayBuf = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);

        if (file.type === "application/pdf" || lower.endsWith(".pdf")) {
          pdfBase64 = buffer.toString("base64");
        } else if (
          file.type.startsWith("text/") ||
          lower.endsWith(".txt") ||
          lower.endsWith(".md") ||
          lower.endsWith(".csv")
        ) {
          uploadedText = buffer.toString("utf-8").slice(0, 60000);
        } else {
          return NextResponse.json(
            {
              error:
                uiLanguage === "id"
                  ? "Format didukung: PDF, TXT, atau Markdown (.md)."
                  : "Supported formats: PDF, TXT, or Markdown (.md).",
            },
            { status: 400 }
          );
        }
      }
    } else {
      const body = (await req.json()) as {
        pastedText?: string;
        uiLanguage?: "id" | "en";
      };
      pastedText = body.pastedText?.trim() ?? "";
      uiLanguage = body.uiLanguage === "en" ? "en" : "id";
    }

    if (!pdfBase64 && !uploadedText && !pastedText) {
      return NextResponse.json(
        {
          error:
            uiLanguage === "id"
              ? "Unggah file panduan brand (PDF/TXT/MD) atau tempel teks/contoh caption terlebih dahulu."
              : "Upload a brand guideline file (PDF/TXT/MD) or paste existing copy first.",
        },
        { status: 400 }
      );
    }

    const summaryLang = uiLanguage === "id" ? "Bahasa Indonesia" : "English";

    const instruction = `You are a senior Brand Voice Strategist extracting structured Brand DNA and Guardrails from a company's existing brand guideline document, style guide, or sample approved social media posts.

Extract accurate, concrete brand rules grounded STRICTLY in the provided source material (infer carefully from tone/samples if a section is not explicitly stated, and keep examples authentic to this exact brand):

1. Brand Identity:
   - "name": the brand name.
   - "description": concise 1-2 sentence summary of what the brand sells and stands for.
   - "targetAudience": concise 1-sentence target audience summary.
   - "primaryLanguage": "id" (primarily Indonesian), "en" (primarily English), or "both" (bilingual ID + EN).
   - "archetypeId": pick the closest Jennifer Aaker Brand Personality dimension: "sincerity", "excitement", "competence", "sophistication", or "ruggedness".
   - "voiceDimensions": score 1 to 5 on all 4 NN/g dimensions:
     * formality (1 = Formal, 5 = Casual)
     * humor (1 = Serious, 5 = Funny)
     * enthusiasm (1 = Matter-of-fact, 5 = Enthusiastic)
     * directness (1 = Respectful, 5 = Irreverent)
2. "userPersona":
   - personaName, roleOrSegment, ageRange, location, goals (up to 4), painPoints (up to 4), preferredChannels (from: Instagram, TikTok, LinkedIn, WhatsApp, YouTube, Email, Website), decisionTriggers.
3. "voicePillars": extract 2 to 3 distinct Voice Pillars with concrete "onBrandExample" and contrasting "offBrandExample" written in the brand's primary language (natural Indonesian if Indonesian, never stiff robotic Bahasa Baku).
4. "glossaryTerms": extract up to 6 preferred vs. avoided terminology pairs (e.g., preferredTerm "Rekan Mitra", avoidedTerm "User", contextNote, language "id" or "en").
5. "keyMessages": extract up to 4 core reusable selling points (title, detail, language).
6. "forbiddenWords": extract up to 6 banned words, exaggerated claims, off-brand phrases, or competitor names (term, reason, language).
7. "extractionSummary": a concise 1-2 sentence summary in ${summaryLang} describing what was extracted from the source.

Return strictly valid JSON matching the schema.`;

    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [{ text: instruction }];

    if (pdfBase64) {
      parts.push({
        inlineData: {
          mimeType: "application/pdf",
          data: pdfBase64,
        },
      });
    }

    const combinedText = [
      fileName ? `Uploaded file name: ${fileName}` : null,
      uploadedText ? `Uploaded document text:\n"""\n${uploadedText}\n"""` : null,
      pastedText ? `Pasted brand notes / approved copy samples:\n"""\n${pastedText.slice(0, 40000)}\n"""` : null,
    ]
      .filter(Boolean)
      .join("\n\n");

    if (combinedText) {
      parts.push({ text: combinedText });
    }

    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.6-flash";

    const response = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts }],
      config: {
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            targetAudience: { type: Type.STRING },
            primaryLanguage: {
              type: Type.STRING,
              enum: ["id", "en", "both"],
            },
            archetypeId: {
              type: Type.STRING,
              enum: [
                "sincerity",
                "excitement",
                "competence",
                "sophistication",
                "ruggedness",
              ],
            },
            voiceDimensions: {
              type: Type.OBJECT,
              properties: {
                formality: { type: Type.INTEGER },
                humor: { type: Type.INTEGER },
                enthusiasm: { type: Type.INTEGER },
                directness: { type: Type.INTEGER },
              },
              required: ["formality", "humor", "enthusiasm", "directness"],
            },
            userPersona: {
              type: Type.OBJECT,
              properties: {
                personaName: { type: Type.STRING },
                roleOrSegment: { type: Type.STRING },
                ageRange: { type: Type.STRING },
                location: { type: Type.STRING },
                goals: { type: Type.ARRAY, items: { type: Type.STRING } },
                painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                preferredChannels: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                decisionTriggers: { type: Type.STRING },
              },
              required: [
                "personaName",
                "roleOrSegment",
                "ageRange",
                "location",
                "goals",
                "painPoints",
                "preferredChannels",
                "decisionTriggers",
              ],
            },
            voicePillars: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  onBrandExample: { type: Type.STRING },
                  offBrandExample: { type: Type.STRING },
                },
                required: [
                  "title",
                  "description",
                  "onBrandExample",
                  "offBrandExample",
                ],
              },
            },
            glossaryTerms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  preferredTerm: { type: Type.STRING },
                  avoidedTerm: { type: Type.STRING },
                  contextNote: { type: Type.STRING },
                  language: { type: Type.STRING, enum: ["id", "en"] },
                },
                required: [
                  "preferredTerm",
                  "avoidedTerm",
                  "contextNote",
                  "language",
                ],
              },
            },
            keyMessages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                  language: { type: Type.STRING, enum: ["id", "en"] },
                },
                required: ["title", "detail", "language"],
              },
            },
            forbiddenWords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  language: { type: Type.STRING, enum: ["id", "en"] },
                },
                required: ["term", "reason", "language"],
              },
            },
            extractionSummary: { type: Type.STRING },
          },
          required: [
            "name",
            "description",
            "targetAudience",
            "primaryLanguage",
            "archetypeId",
            "voiceDimensions",
            "userPersona",
            "voicePillars",
            "glossaryTerms",
            "keyMessages",
            "forbiddenWords",
            "extractionSummary",
          ],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Empty response from Gemini API.");
    }

    const parsed = JSON.parse(rawText) as ImportedBrandGuidelines;
    const normalized: ImportedBrandGuidelines = {
      ...parsed,
      voiceDimensions: {
        formality: clampScore(parsed.voiceDimensions?.formality),
        humor: clampScore(parsed.voiceDimensions?.humor),
        enthusiasm: clampScore(parsed.voiceDimensions?.enthusiasm),
        directness: clampScore(parsed.voiceDimensions?.directness),
      },
      voicePillars: (parsed.voicePillars ?? []).slice(0, 3),
      glossaryTerms: (parsed.glossaryTerms ?? [])
        .filter((g) => g.preferredTerm?.trim() && g.avoidedTerm?.trim())
        .slice(0, 6),
      keyMessages: (parsed.keyMessages ?? [])
        .filter((m) => m.title?.trim() && m.detail?.trim())
        .slice(0, 4),
      forbiddenWords: (parsed.forbiddenWords ?? [])
        .filter((f) => f.term?.trim())
        .slice(0, 6),
    };

    return NextResponse.json({ imported: normalized });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to extract brand guidelines.";
    return NextResponse.json(
      { code: "GEMINI_ERROR", error: message },
      { status: 500 }
    );
  }
}
