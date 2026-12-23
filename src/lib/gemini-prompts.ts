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
    `- Formal (1) vs Casual (5): ${formality}/5`,
    `- Serious (1) vs Funny (5): ${humor}/5`,
    `- Matter-of-fact (1) vs Enthusiastic (5): ${enthusiasm}/5`,
    `- Respectful (1) vs Irreverent (5): ${directness}/5`,
  ].join("\n");
}

export function buildLanguageCraftDirective(
  lang: CopyLanguage,
  formality: number
): string {
  if (lang === "en") {
    return [
      "English Craft Rules:",
      "- Write crisp, human, idiomatic modern English matching the formality score.",
      '- Avoid generic AI clichés ("In today\'s fast-paced world", "game-changer", "elevate your", "dive deep", "unlock the power of").',
      "- Use active voice, specific concrete details, and natural sentence rhythm.",
    ].join("\n");
  }

  const registerGuide =
    formality <= 2
      ? 'Use polished professional Indonesian ("Anda" / "Kami"). Keep sentences crisp and active without bureaucratic jargon.'
      : formality === 3
        ? 'Use warm, modern conversational Indonesian ("Kamu" or the brand\'s preferred greeting + "Kami"). Natural everyday rhythm, never stiff Bahasa Baku.'
        : 'Use relaxed, spoken everyday Indonesian ("kamu" / conversational phrasing). Sound like a smart Indonesian friend, never textbook Bahasa Baku or awkward machine translation.';

  return [
    "Natural Indonesian Copywriting Rules (Anti-Translationese):",
    `- Register calibration: ${registerGuide}`,
    '- NEVER use robotic AI Indonesian bridges or literal English calques: "Di era digital saat ini", "Di dunia yang serba cepat", "Kini hadir sebagai solusi", "Tak perlu khawatir lagi", "Siap menemani langkah Anda", "Tingkatkan permainan Anda", "Selami lebih dalam", "Lebih dari sekadar".',
    "- Open directly with a concrete situation, tension, or action instead of generic setup lines.",
    "- Keep Indonesian punctuation and spelling natural (PUEBI-clean without feeling rigid), and avoid unsubstantiated superlative claims (nomor 1, terampuh, 100% pasti) unless backed by a provided Key Message.",
  ].join("\n");
}

export function describeUserPersona(brand: BrandProfile): string {
  const p = brand.userPersona;
  if (!p) return `Target Audience: ${brand.targetAudience}`;
  const lines = [
    `Persona: ${p.personaName || "Primary Audience"} (${p.roleOrSegment || brand.targetAudience})`,
    p.ageRange || p.location
      ? `Demographics: ${[p.ageRange, p.location].filter(Boolean).join(", ")}`
      : null,
    p.goals.length > 0 ? `Goals: ${p.goals.join("; ")}` : null,
    p.painPoints.length > 0 ? `Pain Points: ${p.painPoints.join("; ")}` : null,
    p.preferredChannels.length > 0
      ? `Preferred Channels: ${p.preferredChannels.join(", ")}`
      : null,
    p.decisionTriggers ? `Decision Triggers: ${p.decisionTriggers}` : null,
  ].filter(Boolean);
  return lines.join("\n");
}

export function buildBrandPillarsPrompt(
  brand: BrandProfile,
  count: number = 3
): string {
  const safeCount = Math.max(1, Math.min(3, Math.round(count)));
  const langLabel =
    brand.primaryLanguage === "id"
      ? "Natural, modern Indonesian (Bahasa Indonesia sehari-hari yang profesional & tidak kaku)"
      : brand.primaryLanguage === "en"
      ? "Natural, crisp modern English"
      : "Bilingual: natural modern Indonesian with crisp English phrasing where appropriate";
  const craftLang: CopyLanguage = brand.primaryLanguage === "en" ? "en" : "id";

  return `You are a senior Brand Voice Strategist.
Generate ${safeCount} distinct, actionable Brand Voice Pillar${safeCount > 1 ? "s" : ""} for the following brand.

Brand Name: ${brand.name || "Untitled Brand"}
Business & Product Description: ${brand.description || "General consumer/business brand"}
Brand Personality (Aaker): ${brand.archetypeId || "custom"}
${describeUserPersona(brand)}
Primary Output Language: ${langLabel}

NN/g Voice Dimension Scores (1-5):
${describeVoiceDimensions(brand)}

${buildLanguageCraftDirective(craftLang, brand.voiceDimensions.formality)}

Requirements:
- Return exactly ${safeCount} pillar${safeCount > 1 ? "s" : ""} in the "pillars" array.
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

=== BRAND IDENTITY & USER PERSONA ===
Brand Name: ${brand.name}
Business & Product: ${brand.description}
Brand Personality (Aaker): ${brand.archetypeId || "custom"}
${describeUserPersona(brand)}
Language Directive: ${langInstruction}

=== NN/g VOICE DIMENSION CALIBRATION (1-5 SCALE) ===
${describeVoiceDimensions(brand)}

=== LANGUAGE CRAFT & ANTI-AI-SLOP RULES ===
${buildLanguageCraftDirective(resolvedLang, brand.voiceDimensions.formality)}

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

export interface ContentStudioPromptOptions {
  durationSeconds?: number;
  slideCount?: number;
}

function formatSecondsAsMMSS(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function buildContentStudioUserPrompt(
  format: ContentFormat,
  brief: string,
  options?: ContentStudioPromptOptions
): string {
  if (format === "video_script") {
    const targetDuration =
      options?.durationSeconds && options.durationSeconds >= 5
        ? Math.min(Math.round(options.durationSeconds), 300)
        : 30;
    const endLabel = formatSecondsAsMMSS(targetDuration);
    const beatGuide =
      targetDuration <= 15
        ? "3 to 4 tight beats"
        : targetDuration <= 45
        ? "4 to 5 well-paced beats"
        : "5 to 7 structured beats";

    return `Create a high-retention short-form Video Script (Reels / TikTok / Shorts) for the following campaign brief:

Brief: ${brief}
Target Duration: ${targetDuration} seconds (00:00 to ${endLabel})

Structure the "segments" array into ${beatGuide} that add up cleanly from 00:00 to ${endLabel}:
- Every segment MUST include an exact "timecode" formatted as "MM:SS - MM:SS" (e.g. "00:00 - 00:03", "00:03 - 00:10", ..., ending at "${endLabel}").
- Every segment MUST include a short "section" label (e.g. "Hook", "Problem", "Core value", "Proof", "CTA").
- Every segment MUST include a concrete "visualCue" and a natural, spoken "audioVoiceover" timed to fit that exact second range (~2.5 words per second).
- Ensure the voiceover reads smoothly as one continuous script when all segments are joined together.`;
  }

  if (format === "carousel") {
    const slideCount =
      options?.slideCount && options.slideCount >= 3
        ? Math.min(Math.round(options.slideCount), 20)
        : 6;

    return `Create an educational/promotional Instagram & LinkedIn Carousel for the following campaign brief:

Brief: ${brief}

Structure the "slides" array into EXACTLY ${slideCount} slides:
- Slide 1: role = "Slide 1: Scroll-Stopping Cover"
- Slides 2 to ${slideCount - 1}: role = "Slide 2: Core Point" .. "Slide ${slideCount - 1}: Core Point"
- Slide ${slideCount}: role = "Slide ${slideCount}: Summary & Save CTA"
Also provide a cohesive social "caption" summarizing the carousel.`;
  }

  if (format === "caption") {
    return `Create a dedicated social media Caption (Instagram / TikTok / LinkedIn) for the following campaign brief:

Brief: ${brief}

Include:
- "hook": a concise, scroll-stopping opening line (1-2 sentences) that appears before the "more" fold.
- "body": scannable main caption paragraphs with natural line breaks that deliver the core message.
- "cta": one clear, natural call-to-action closing line.
- "hashtags": 3 to 5 relevant, non-spammy hashtags.`;
  }

  return `Create a scannable Single Post for the following campaign brief:

Brief: ${brief}

Include:
- "mainCopy": well-spaced, scannable primary post copy with clear hook, body, and CTA.
- "alternativeHooks": exactly 2 alternative opening hook/headline variations.
- "hashtags": 3 to 5 relevant, non-spammy hashtags.`;
}
