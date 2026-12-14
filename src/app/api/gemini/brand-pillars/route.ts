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
            "Gemini API key belum dikonfigurasi. Tambahkan GEMINI_API_KEY di .env.local atau masukkan API key Anda di pengaturan cepat.",
        },
        { status: 401 }
      );
    }

    const body = (await req.json()) as { brand?: BrandProfile };
    if (!body?.brand) {
      return NextResponse.json(
        { error: "Data brand tidak lengkap." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = buildBrandPillarsPrompt(body.brand);

    const model = process.env.GEMINI_MODEL?.trim() || "gemini-4-hydrogen";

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
      .slice(0, 3)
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
