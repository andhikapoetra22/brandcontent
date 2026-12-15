import {
  ForbiddenWord,
  GeneratedPayload,
  GlossaryTerm,
} from "@/types/brandrail";

export interface GuardrailViolation {
  id: string;
  ruleType: "forbidden" | "avoided_term";
  term: string;
  replacement: string | null;
  reasonOrNote: string;
  count: number;
}

export interface GuardrailScanResult {
  isCompliant: boolean;
  totalViolations: number;
  violations: GuardrailViolation[];
}

export interface TextSegment {
  text: string;
  violation?: GuardrailViolation;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildTermRegex(term: string): RegExp | null {
  const trimmed = term.trim();
  if (!trimmed) return null;
  const escaped = escapeRegExp(trimmed);
  // Word-boundary friendly matching for alphanumeric edges while supporting symbols like %
  const startsWord = /^[A-Za-z0-9]/.test(trimmed);
  const endsWord = /[A-Za-z0-9]$/.test(trimmed);
  const prefix = startsWord ? "\\b" : "";
  const suffix = endsWord ? "\\b" : "";
  return new RegExp(`${prefix}${escaped}${suffix}`, "gi");
}

export function extractPayloadStrings(payload: GeneratedPayload): string[] {
  if (payload.format === "video_script") {
    return [
      payload.title,
      ...payload.segments.flatMap((seg) => [seg.visualCue, seg.audioVoiceover]),
    ];
  }
  if (payload.format === "carousel") {
    return [
      payload.title,
      payload.caption,
      ...payload.slides.flatMap((slide) => [
        slide.headline,
        slide.body,
        slide.visualDirection,
      ]),
    ];
  }
  if (payload.format === "caption") {
    return [
      payload.title,
      payload.caption.hook,
      payload.caption.body,
      payload.caption.cta,
      ...payload.caption.hashtags,
    ];
  }
  return [
    payload.title,
    payload.post.mainCopy,
    ...payload.post.alternativeHooks,
    ...payload.post.hashtags,
  ];
}

export function scanTextForViolations(
  texts: string[],
  glossaryTerms: GlossaryTerm[],
  forbiddenWords: ForbiddenWord[]
): GuardrailScanResult {
  const combined = texts.join("\n");
  const violations: GuardrailViolation[] = [];

  for (const fw of forbiddenWords) {
    const regex = buildTermRegex(fw.term);
    if (!regex) continue;
    const matches = combined.match(regex);
    if (matches && matches.length > 0) {
      violations.push({
        id: `forb-${fw.id}`,
        ruleType: "forbidden",
        term: fw.term,
        replacement: null,
        reasonOrNote:
          fw.reason || "Kata terlarang sesuai daftar negative constraints brand.",
        count: matches.length,
      });
    }
  }

  for (const gt of glossaryTerms) {
    const regex = buildTermRegex(gt.avoidedTerm);
    if (!regex) continue;
    const matches = combined.match(regex);
    if (matches && matches.length > 0) {
      violations.push({
        id: `gloss-${gt.id}`,
        ruleType: "avoided_term",
        term: gt.avoidedTerm,
        replacement: gt.preferredTerm,
        reasonOrNote:
          gt.contextNote || `Gunakan "${gt.preferredTerm}" alih-alih "${gt.avoidedTerm}".`,
        count: matches.length,
      });
    }
  }

  const totalViolations = violations.reduce((sum, v) => sum + v.count, 0);

  return {
    isCompliant: totalViolations === 0,
    totalViolations,
    violations,
  };
}

export function scanPayloadForViolations(
  payload: GeneratedPayload,
  glossaryTerms: GlossaryTerm[],
  forbiddenWords: ForbiddenWord[]
): GuardrailScanResult {
  return scanTextForViolations(
    extractPayloadStrings(payload),
    glossaryTerms,
    forbiddenWords
  );
}

export function segmentTextWithViolations(
  text: string,
  violations: GuardrailViolation[]
): TextSegment[] {
  if (!text || violations.length === 0) {
    return [{ text }];
  }

  // Sort longer terms first so multi-word matches win over sub-words
  const sorted = [...violations].sort((a, b) => b.term.length - a.term.length);
  const patternParts = sorted
    .map((v) => {
      const trimmed = v.term.trim();
      if (!trimmed) return null;
      const escaped = escapeRegExp(trimmed);
      const startsWord = /^[A-Za-z0-9]/.test(trimmed);
      const endsWord = /[A-Za-z0-9]$/.test(trimmed);
      return `${startsWord ? "\\b" : ""}${escaped}${endsWord ? "\\b" : ""}`;
    })
    .filter((p): p is string => Boolean(p));

  if (patternParts.length === 0) return [{ text }];

  const combinedRegex = new RegExp(`(${patternParts.join("|")})`, "gi");
  const segments: TextSegment[] = [];
  let lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = combinedRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index) });
    }
    const matchedStr = match[0];
    const matchedViolation = sorted.find(
      (v) => v.term.toLowerCase() === matchedStr.toLowerCase()
    );
    segments.push({
      text: matchedStr,
      violation: matchedViolation,
    });
    lastIndex = match.index + matchedStr.length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex) });
  }

  return segments;
}

function matchCaseReplacement(original: string, replacement: string): string {
  if (!original) return replacement;
  const firstChar = original[0];
  if (firstChar === firstChar.toUpperCase() && firstChar !== firstChar.toLowerCase()) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function autoFixString(
  text: string,
  glossaryTerms: GlossaryTerm[],
  forbiddenWords: ForbiddenWord[],
  ignoredIds: string[] = []
): string {
  let result = text;
  const ignoredSet = new Set(ignoredIds);

  const sortedGlossary = [...glossaryTerms]
    .filter((gt) => !ignoredSet.has(`gloss-${gt.id}`))
    .sort((a, b) => b.avoidedTerm.length - a.avoidedTerm.length);
  for (const gt of sortedGlossary) {
    const regex = buildTermRegex(gt.avoidedTerm);
    if (!regex) continue;
    result = result.replace(regex, (matched) =>
      matchCaseReplacement(matched, gt.preferredTerm)
    );
  }

  const sortedForbidden = [...forbiddenWords]
    .filter((fw) => !ignoredSet.has(`forb-${fw.id}`))
    .sort((a, b) => b.term.length - a.term.length);
  for (const fw of sortedForbidden) {
    const regex = buildTermRegex(fw.term);
    if (!regex) continue;
    result = result.replace(regex, (matched) => {
      const lower = matched.toLowerCase();
      if (lower.includes("100%")) return "optimal";
      if (lower === "termurah") return "terjangkau";
      if (lower === "paling bagus") return "andal";
      if (lower === "auto cuan") return "lebih terukur";
      return "[disesuaikan]";
    });
  }

  return result.replace(/\s{2,}/g, " ").trim();
}

export function autoFixText(
  text: string,
  glossaryTerms: GlossaryTerm[],
  forbiddenWords: ForbiddenWord[],
  ignoredIds: string[] = []
): string {
  return autoFixString(text, glossaryTerms, forbiddenWords, ignoredIds);
}

export function autoFixPayload(
  payload: GeneratedPayload,
  glossaryTerms: GlossaryTerm[],
  forbiddenWords: ForbiddenWord[],
  ignoredIds: string[] = []
): GeneratedPayload {
  const fix = (s: string) =>
    autoFixString(s, glossaryTerms, forbiddenWords, ignoredIds);

  if (payload.format === "video_script") {
    return {
      format: "video_script",
      title: fix(payload.title),
      durationSeconds: payload.durationSeconds,
      segments: payload.segments.map((seg) => ({
        ...seg,
        visualCue: fix(seg.visualCue),
        audioVoiceover: fix(seg.audioVoiceover),
      })),
    };
  }

  if (payload.format === "carousel") {
    return {
      format: "carousel",
      title: fix(payload.title),
      caption: fix(payload.caption),
      slides: payload.slides.map((slide) => ({
        ...slide,
        headline: fix(slide.headline),
        body: fix(slide.body),
        visualDirection: fix(slide.visualDirection),
      })),
    };
  }

  if (payload.format === "caption") {
    return {
      format: "caption",
      title: fix(payload.title),
      caption: {
        hook: fix(payload.caption.hook),
        body: fix(payload.caption.body),
        cta: fix(payload.caption.cta),
        hashtags: payload.caption.hashtags.map((tag) => fix(tag)),
      },
    };
  }

  return {
    format: "single_post",
    title: fix(payload.title),
    post: {
      mainCopy: fix(payload.post.mainCopy),
      alternativeHooks: [
        fix(payload.post.alternativeHooks[0]),
        fix(payload.post.alternativeHooks[1]),
      ],
      hashtags: payload.post.hashtags.map((tag) => fix(tag)),
    },
  };
}
