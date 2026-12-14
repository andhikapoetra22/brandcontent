import {
  BrandProfile,
  ContentFormat,
  CopyLanguage,
  ForbiddenWord,
  GlossaryTerm,
  KeyMessage,
} from "@/types/brandrail";

export function describeVoiceDimensions(brand: BrandProfile): string {
  const { formality, humor, enthusiasm, directness } = brand.voiceDimensions;
  return [
    `- Formality (1=Formal, 5=Kasual/Santai): ${formality}/5`,
    `- Humor (1=Serius, 5=Humoris/Playful): ${humor}/5`,
    `- Enthusiasm (1=Tenang/Objektif, 5=Antusias/Ekspresif): ${enthusiasm}/5`,
    `- Directness (1=Hormat/Melayani, 5=Tegas/Blak-blakan): ${directness}/5`,
  ].join("\n");
}

export function buildBrandPillarsPrompt(brand: BrandProfile): string {
  const langLabel =
    brand.primaryLanguage === "id"
      ? "Natural, modern Indonesian (Bahasa Indonesia sehari-hari yang profesional & tidak kaku)"
      : brand.primaryLanguage === "en"
      ? "Natural, crisp modern English"
      : "Bilingual: natural modern Indonesian with crisp English phrasing where appropriate";

  return `You are a senior Brand Voice Strategist.
Generate 3 distinct, actionable Brand Voice Pillars for the following brand.

Brand Name: ${brand.name}
Business & Product Description: ${brand.description}
Target Audience: ${brand.targetAudience}
Primary Output Language: ${langLabel}

Voice Dimension Scores (1-5):
${describeVoiceDimensions(brand)}

Requirements:
- Every pillar must have a concise title, a 1-sentence behavioral description, one concrete "onBrandExample" copy snippet tailored to this exact business, and one contrasting "offBrandExample" copy snippet showing what NOT to sound like.
- Write all fields in ${langLabel}.
- Return strictly valid JSON matching the requested schema.`;
}

export function buildContentStudioSystemInstruction(
  brand: BrandProfile,
  glossaryTerms: GlossaryTerm[],
  selectedKeyMessages: KeyMessage[],
  forbiddenWords: ForbiddenWord[],
  targetLanguage?: CopyLanguage
): string {
  const resolvedLang: CopyLanguage =
    targetLanguage ?? (brand.primaryLanguage === "en" ? "en" : "id");
  const langInstruction =
    resolvedLang === "id"
      ? "Write ALL output copy in natural, modern, idiomatic Indonesian (avoid robotic translationese)."
      : "Write ALL output copy in crisp, natural modern English.";

  const pillarsBlock =
    brand.voicePillars.length > 0
      ? brand.voicePillars
          .map(
            (p, idx) =>
              `${idx + 1}. ${p.title}: ${p.description}\n   - DO (On-Brand): "${p.onBrandExample}"\n   - DON'T (Off-Brand): "${p.offBrandExample}"`
          )
          .join("\n")
      : "No custom pillars defined; rely on the voice dimension scores.";

  const glossaryBlock =
    glossaryTerms.length > 0
      ? glossaryTerms
          .map(
            (g) =>
              `- ALWAYS use "${g.preferredTerm}" INSTEAD OF "${g.avoidedTerm}"${
                g.contextNote ? ` (${g.contextNote})` : ""
              }`
          )
          .join("\n")
      : "- None specified.";

  const keyMessagesBlock =
    selectedKeyMessages.length > 0
      ? selectedKeyMessages
          .map((m) => `- [${m.title}]: ${m.detail}`)
          .join("\n")
      : "- No specific key messages injected; focus on the brief.";

  const forbiddenBlock =
    forbiddenWords.length > 0
      ? forbiddenWords
          .map((f) => `- "${f.term}"${f.reason ? ` (${f.reason})` : ""}`)
          .join("\n")
      : "- None specified.";

  return `You are the dedicated Brand Copywriter & Guardrail Enforcer for "${brand.name}".

=== BRAND IDENTITY ===
Brand Name: ${brand.name}
Business & Product: ${brand.description}
Target Audience: ${brand.targetAudience}
Language Directive: ${langInstruction}

=== VOICE DIMENSION CALIBRATION (1-5 SCALE) ===
${describeVoiceDimensions(brand)}

=== BRAND VOICE PILLARS (ON-BRAND VS OFF-BRAND) ===
${pillarsBlock}

=== MANDATORY GLOSSARY TERMINOLOGY ===
You MUST strictly follow these term substitutions and NEVER output the avoided terms:
${glossaryBlock}

=== KEY MESSAGES TO WEAVE IN NATURALLY ===
${keyMessagesBlock}

=== FORBIDDEN WORDS & NEGATIVE CONSTRAINTS (ZERO TOLERANCE) ===
NEVER include any of these words, claims, or competitor names anywhere in your output:
${forbiddenBlock}

=== OUTPUT DISCIPLINE ===
- Adhere strictly to the requested JSON schema.
- Ensure the copy is immediately publish-ready, specific to the product, and respects every guardrail above.`;
}

export function buildContentStudioUserPrompt(
  format: ContentFormat,
  brief: string
): string {
  if (format === "video_script") {
    return `Create a high-retention short-form Video Script (Reels / TikTok / Shorts) for the following campaign brief:

Brief: ${brief}

Structure the script into exactly 3 sequential segments in the "segments" array:
1. section: "Hook (0-3s)": scroll-stopping visual cue and opening voiceover line.
2. section: "Retention Body": core story/value explanation with visual pacing cues and voiceover.
3. section: "CTA": clear call-to-action visual cue and closing voiceover.`;
  }

  if (format === "carousel") {
    return `Create an educational/promotional Instagram & LinkedIn Carousel for the following campaign brief:

Brief: ${brief}

Structure the "slides" array into 6 slides:
- Slide 1: role = "Slide 1: Scroll-Stopping Cover"
- Slides 2 to 5: role = "Slide 2: Core Point" .. "Slide 5: Core Point"
- Slide 6: role = "Slide 6: Summary & Save CTA"
Also provide a cohesive social "caption" summarizing the carousel.`;
  }

  return `Create a scannable Single Post / Caption for the following campaign brief:

Brief: ${brief}

Include:
- "mainCopy": well-spaced, scannable primary caption with clear hook, body, and CTA.
- "alternativeHooks": exactly 2 alternative opening hook/headline variations.
- "hashtags": 3 to 5 relevant, non-spammy hashtags.`;
}
