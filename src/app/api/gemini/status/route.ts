import { NextResponse } from "next/server";

export async function GET() {
  const hasEnvKey = Boolean(
    process.env.GEMINI_API_KEY?.trim() ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY?.trim()
  );
  return NextResponse.json({ hasEnvKey });
}
