export type CopyLanguage = "id" | "en";

export type OutputLanguage = "id" | "en" | "both";

export type PlanTier = "free" | "pro";

export type ArchetypeId =
  | "trusted_expert"
  | "witty_neighbor"
  | "bold_challenger"
  | "empathetic_guide";

export interface VoiceDimensions {
  /** 1 = Formal, 5 = Kasual / Santai */
  formality: number;
  /** 1 = Serius, 5 = Humoris / Playful */
  humor: number;
  /** 1 = Tenang / Objektif, 5 = Antusias / Ekspresif */
  enthusiasm: number;
  /** 1 = Hormat / Melayani, 5 = Tegas / Blak-blakan */
  directness: number;
}

export interface VoicePillar {
  id: string;
  title: string;
  description: string;
  onBrandExample: string;
  offBrandExample: string;
}

export interface GlossaryTerm {
  id: string;
  brandId: string;
  preferredTerm: string;
  avoidedTerm: string;
  contextNote: string;
  language?: CopyLanguage;
  createdAt: string;
}

export interface KeyMessage {
  id: string;
  brandId: string;
  title: string;
  detail: string;
  language?: CopyLanguage;
  createdAt: string;
}

export interface ForbiddenWord {
  id: string;
  brandId: string;
  term: string;
  reason: string;
  language?: CopyLanguage;
  createdAt: string;
}

export type ContentFormat = "video_script" | "carousel" | "single_post";

export interface VideoScriptSegment {
  section: "Hook (0-3s)" | "Retention Body" | "CTA";
  visualCue: string;
  audioVoiceover: string;
}

export interface CarouselSlide {
  slideNumber: number;
  role: string;
  headline: string;
  body: string;
  visualDirection: string;
}

export interface SinglePostOutput {
  mainCopy: string;
  alternativeHooks: [string, string];
  hashtags: string[];
}

export type GeneratedPayload =
  | {
      format: "video_script";
      title: string;
      segments: VideoScriptSegment[];
    }
  | {
      format: "carousel";
      title: string;
      slides: CarouselSlide[];
      caption: string;
    }
  | {
      format: "single_post";
      title: string;
      post: SinglePostOutput;
    };

export type ContentStatus = "draft" | "scheduled" | "published";

export interface GeneratedContent {
  id: string;
  brandId: string;
  format: ContentFormat;
  brief: string;
  injectedMessageIds: string[];
  payload: GeneratedPayload;
  scheduledDate?: string;
  status?: ContentStatus;
  channel?: string;
  language?: CopyLanguage;
  createdAt: string;
}

export interface BrandProfile {
  id: string;
  name: string;
  description: string;
  targetAudience: string;
  primaryLanguage: OutputLanguage;
  archetypeId: ArchetypeId | null;
  voiceDimensions: VoiceDimensions;
  voicePillars: VoicePillar[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceState {
  plan: PlanTier;
  generationsUsed: number;
  generationsLimit: number;
  activeBrandId: string;
  brands: BrandProfile[];
  glossaryTerms: GlossaryTerm[];
  keyMessages: KeyMessage[];
  forbiddenWords: ForbiddenWord[];
  generatedHistory: GeneratedContent[];
}

export const FREE_TIER_LIMITS = {
  maxBrands: 1,
  maxRulesTotal: 25,
  maxMonthlyGenerations: 10,
} as const;
