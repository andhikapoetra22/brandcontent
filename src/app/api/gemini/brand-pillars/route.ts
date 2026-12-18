import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { buildBrandPillarsPrompt } from "@/lib/gemini-prompts";
import { BrandProfile, VoicePillar } from "@/types/brandrail";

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
      maxPillars?: number;
    };
    if (!body?.brand) {
      return NextResponse.json(
        { error: "Data brand tidak lengkap." },
        { status: 400 }
      );
    }

    const pillarCount =
      typeof body.maxPillars === "number" && body.maxPillars >= 1
        ? Math.min(3, Math.round(body.maxPillars))
        : 3;

    const ai = new GoogleGenAI({ apiKey });
    const prompt = buildBrandPillarsPrompt(body.brand, pillarCount);

    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.6-flash";

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pillars: {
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
          },
          required: ["pillars"],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Respons kosong dari Gemini API.");
    }

    const parsed = JSON.parse(rawText) as {
      pillars: Array<{
        title: string;
        description: string;
        onBrandExample: string;
        offBrandExample: string;
      }>;
    };

    const pillars: VoicePillar[] = (parsed.pillars ?? [])
      .slice(0, pillarCount)
      .map((item, idx) => ({
        id: `pillar-${Date.now()}-${idx + 1}`,
        title: item.title,
        description: item.description,
        onBrandExample: item.onBrandExample,
        offBrandExample: item.offBrandExample,
      }));

    return NextResponse.json({ pillars });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memanggil Gemini API.";
    return NextResponse.json(
      { code: "GEMINI_ERROR", error: message },
      { status: 500 }
    );
  }
}
