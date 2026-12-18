export type CopyLanguage = "id" | "en";

export type OutputLanguage = "id" | "en" | "both";

export type PlanTier = "free" | "pro";

export type ArchetypeId =
  | "sincerity"
  | "excitement"
  | "competence"
  | "sophistication"
  | "ruggedness";

export interface VoiceDimensions {
  /** NN/g Dimension 1: 1 = Formal, 5 = Casual */
  formality: number;
  /** NN/g Dimension 2: 1 = Serious, 5 = Funny */
  humor: number;
  /** NN/g Dimension 3: 1 = Matter-of-fact, 5 = Enthusiastic */
  enthusiasm: number;
  /** NN/g Dimension 4: 1 = Respectful, 5 = Irreverent */
  directness: number;
}

export interface UserPersona {
  personaName: string;
  roleOrSegment: string;
  ageRange: string;
  location: string;
  goals: string[];
  painPoints: string[];
  preferredChannels: string[];
  decisionTriggers: string;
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

export type ContentFormat =
  | "video_script"
  | "carousel"
  | "single_post"
  | "caption";

export interface VideoScriptSegment {
  timecode?: string;
  section: string;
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

export interface CaptionOutput {
  hook: string;
  body: string;
  cta: string;
  hashtags: string[];
}

export type GeneratedPayload =
  | {
      format: "video_script";
      title: string;
      durationSeconds?: number;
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
    }
  | {
      format: "caption";
      title: string;
      caption: CaptionOutput;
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
  userPersona?: UserPersona;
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
  guestGenerationsUsed?: number;
  generationsLimit: number;
  activeBrandId: string;
  brands: BrandProfile[];
  glossaryTerms: GlossaryTerm[];
  keyMessages: KeyMessage[];
  forbiddenWords: ForbiddenWord[];
  generatedHistory: GeneratedContent[];
}

export const GUEST_TIER_LIMITS = {
  maxBrands: 1,
  maxVoicePillars: 1,
  maxGenerations: 2,
} as const;

export const FREE_TIER_LIMITS = {
  maxBrands: 1,
  maxVoicePillars: 1,
  maxTerminology: 3,
  maxKeyMessages: 1,
  maxForbiddenWords: 3,
  maxMonthlyGenerations: 5,
} as const;
