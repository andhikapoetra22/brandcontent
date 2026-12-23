import { NextRequest, NextResponse } from "next/server";
import { POST as checkAlignmentPost } from "@/app/api/gemini/check-alignment/route";
import { scanTextForViolations } from "@/lib/guardrail-scanner";
import {
  BrandProfile,
  CopyLanguage,
  ForbiddenWord,
  GlossaryTerm,
} from "@/types/brandrail";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-gemini-api-key",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = (await req.json()) as {
      brand?: BrandProfile;
      copy?: string;
      context?: string;
      glossaryTerms?: GlossaryTerm[];
      forbiddenWords?: ForbiddenWord[];
      uiLanguage?: "id" | "en";
      targetLanguage?: CopyLanguage;
    };

    if (!rawBody?.brand || !rawBody?.copy?.trim()) {
      return NextResponse.json(
        { error: "Brand profile and copy text are required." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const scan = scanTextForViolations(
      [rawBody.copy],
      rawBody.glossaryTerms ?? [],
      rawBody.forbiddenWords ?? []
    );

    const forwardReq = new NextRequest(req.url, {
      method: "POST",
      headers: req.headers,
      body: JSON.stringify(rawBody),
    });

    const alignmentRes = await checkAlignmentPost(forwardReq);
    const alignmentJson = (await alignmentRes.json()) as Record<string, unknown>;

    return NextResponse.json(
      {
        ...alignmentJson,
        guardrailScan: scan,
      },
      { status: alignmentRes.status, headers: CORS_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to run extension check.";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
