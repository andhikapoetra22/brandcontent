import { GoogleGenAI, Schema, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import {
  buildContentStudioSystemInstruction,
  buildContentStudioUserPrompt,
} from "@/lib/gemini-prompts";
import {
  BrandProfile,
  ContentFormat,
  CopyLanguage,
  ForbiddenWord,
  GeneratedPayload,
  GlossaryTerm,
  KeyMessage,
} from "@/types/brandrail";

function getSchemaForFormat(format: ContentFormat): Schema {
  if (format === "video_script") {
    return {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        segments: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              timecode: { type: Type.STRING },
              section: { type: Type.STRING },
              visualCue: { type: Type.STRING },
              audioVoiceover: { type: Type.STRING },
            },
            required: ["timecode", "section", "visualCue", "audioVoiceover"],
          },
        },
      },
      required: ["title", "segments"],
    };
  }

  if (format === "carousel") {
    return {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        caption: { type: Type.STRING },
        slides: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              slideNumber: { type: Type.INTEGER },
              role: { type: Type.STRING },
              headline: { type: Type.STRING },
              body: { type: Type.STRING },
              visualDirection: { type: Type.STRING },
            },
            required: [
              "slideNumber",
              "role",
              "headline",
              "body",
              "visualDirection",
            ],
          },
        },
      },
      required: ["title", "caption", "slides"],
    };
  }

  if (format === "caption") {
    return {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        hook: { type: Type.STRING },
        body: { type: Type.STRING },
        cta: { type: Type.STRING },
        hashtags: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ["title", "hook", "body", "cta", "hashtags"],
    };
  }

  return {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      mainCopy: { type: Type.STRING },
      alternativeHooks: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      hashtags: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
    },
    required: ["title", "mainCopy", "alternativeHooks", "hashtags"],
  };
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
      format?: ContentFormat;
      brief?: string;
      glossaryTerms?: GlossaryTerm[];
      selectedKeyMessages?: KeyMessage[];
      forbiddenWords?: ForbiddenWord[];
      targetLanguage?: CopyLanguage;
      durationSeconds?: number;
      slideCount?: number;
    };

    if (!body?.brand || !body?.format || !body?.brief?.trim()) {
      return NextResponse.json(
        { error: "Brand, format konten, dan campaign brief wajib diisi." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const systemInstruction = buildContentStudioSystemInstruction(
      body.brand,
      body.glossaryTerms ?? [],
      body.selectedKeyMessages ?? [],
      body.forbiddenWords ?? [],
      body.targetLanguage
    );
    const userPrompt = buildContentStudioUserPrompt(body.format, body.brief, {
      durationSeconds: body.durationSeconds,
      slideCount: body.slideCount,
    });

    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.6-flash";

    const response = await ai.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.75,
        responseMimeType: "application/json",
        responseSchema: getSchemaForFormat(body.format),
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Respons kosong dari Gemini API.");
    }

    const parsed = JSON.parse(rawText);

    let payload: GeneratedPayload;
    if (body.format === "video_script") {
      payload = {
        format: "video_script",
        title: parsed.title ?? "Video Script",
        durationSeconds: body.durationSeconds,
        segments: Array.isArray(parsed.segments) ? parsed.segments : [],
      };
    } else if (body.format === "carousel") {
      payload = {
        format: "carousel",
        title: parsed.title ?? "Carousel Deck",
        caption: parsed.caption ?? "",
        slides: Array.isArray(parsed.slides) ? parsed.slides : [],
      };
    } else if (body.format === "caption") {
      payload = {
        format: "caption",
        title: parsed.title ?? "Caption",
        caption: {
          hook: parsed.hook ?? "",
          body: parsed.body ?? "",
          cta: parsed.cta ?? "",
          hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
        },
      };
    } else {
      const hooks: string[] = Array.isArray(parsed.alternativeHooks)
        ? parsed.alternativeHooks
        : [];
      payload = {
        format: "single_post",
        title: parsed.title ?? "Single Post",
        post: {
          mainCopy: parsed.mainCopy ?? "",
          alternativeHooks: [
            hooks[0] ?? "Hook alternatif 1",
            hooks[1] ?? "Hook alternatif 2",
          ],
          hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
        },
      };
    }

    return NextResponse.json({ payload, systemInstruction });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menghasilkan konten dengan Gemini API.";
    return NextResponse.json(
      { code: "GEMINI_ERROR", error: message },
      { status: 500 }
    );
  }
}
