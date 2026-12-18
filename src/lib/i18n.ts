export type UiLanguage = "en" | "id";

export interface UiDictionary {
  nav: {
    overview: string;
    workflow: string;
    brandDna: string;
    brandDnaHint: string;
    glossary: string;
    glossaryHint: string;
    checker: string;
    checkerHint: string;
    studio: string;
    studioHint: string;
    calendar: string;
    calendarHint: string;
    brands: string;
    newBrand: string;
    untitledBrand: string;
    proUnlimited: string;
    freeLeft: (left: number, limit: number) => string;
    guestLeft: (left: number, limit: number) => string;
    signInGoogle: string;
    upgrade: string;
    resetDemo: string;
    resetConfirm: string;
    resetBtn: string;
    cancel: string;
  };
  header: {
    searchPlaceholder: (brand: string) => string;
    noSearchMatch: (q: string) => string;
    free: string;
    guest: string;
  };
  guestGate: {
    badge: string;
    title: (moduleName: string) => string;
    subtitle: string;
    unlockListTitle: string;
    googleCta: string;
    backToDna: string;
    goToStudio: string;
  };
  overview: {
    draftContent: string;
    checkCopy: string;
    workflowTitle: string;
    workflowSubtitle: string;
    step: (n: number) => string;
    dnaDesc: string;
    dnaCount: (n: number) => string;
    dnaCta: string;
    glossaryDesc: string;
    glossaryCountPro: (n: number) => string;
    glossaryCountFree: (n: number, max: number) => string;
    glossaryCta: string;
    checkerDesc: string;
    checkerCount: string;
    checkerCta: string;
    studioDesc: string;
    studioCta: string;
    activeGuardrails: string;
    manageRules: string;
    guardrailsSub: (brand: string) => string;
    preferredTerms: string;
    keyMessages: string;
    blockedPhrases: string;
    recentDrafts: string;
    openStudio: string;
    recentDraftsSub: string;
    noDraftsTitle: string;
    noDraftsDesc: string;
    startFirstDraft: string;
  };
  brandDna: {
    title: string;
    subtitle: (brand: string) => string;
    tabVoice: string;
    tabPillars: string;
    tabPersona: string;
    tabProfile: string;
    archetypeTitle: string;
    archetypeFramework: string;
    locked: string;
    change: string;
    archetypeHelp: string;
    lockArchetype: string;
    slidersTitle: string;
    slidersSub: string;
    slidersFramework: string;
    livePreviewTitle: string;
    livePreviewSub: string;
    copy: string;
    copied: string;
    nextGlossary: string;
    pillarsHeader: string;
    pillarsSub: (brand: string) => string;
    addPillar: string;
    generateGemini: string;
    generating: string;
    profileTitle: string;
    profileSub: string;
    brandName: string;
    outputLanguage: string;
    langIndonesian: string;
    langEnglish: string;
    langBoth: string;
    copyOutputLanguage: string;
    businessDesc: string;
    targetAudience: string;
    brandNamePlaceholder: string;
    businessDescPlaceholder: string;
    targetAudiencePlaceholder: string;
    nextVoicePreview: string;
    nextStudio: string;
    emptyPillarsTitle: string;
    emptyPillarsDesc: string;
    fillProfileFirst: string;
    pillarLimitBadge: (count: number, max: number) => string;
  };
  glossary: {
    title: string;
    subtitle: (brand: string) => string;
    addTerm: string;
    addMessage: string;
    addList: string;
    tabTerms: string;
    tabMessages: string;
    tabForbidden: string;
    filterPlaceholder: string;
    terminologyHelp: string;
    keyMessagesHelp: string;
    forbiddenHelp: string;
    emptyTerms: string;
    emptyMessages: string;
    emptyForbidden: string;
    nextChecker: string;
  };
  checker: {
    title: string;
    subtitle: (brand: string) => string;
    inputLabel: string;
    inputPlaceholder: string;
    contextLabel: string;
    contextPlaceholder: string;
    loadSampleBtn: string;
    checkBtn: string;
    checkingBtn: string;
    autoFixBtn: string;
    copyFixedBtn: string;
    emptyTitle: string;
    emptyDesc: string;
    guardrailPass: string;
    guardrailFail: (n: number) => string;
    aiAuditTitle: string;
    aiAuditSub: string;
    alignmentScore: string;
    dimensionMatch: string;
    suggestedRewrite: string;
    copyRewrite: string;
    issuesFound: string;
    noIssues: string;
    missingKeyHint: string;
    setKeyBtn: string;
    clearBtn: string;
    scanningStatus: string;
    checkedJustNow: string;
    ignoreBtn: string;
    ignoreRuleBtn: string;
    ignoredCount: (n: number) => string;
    restoreBtn: string;
    ignoredLabel: string;
    draftSavedHint: string;
  };
  studio: {
    title: string;
    subtitle: (brand: string) => string;
    testSample: string;
    platformFormat: string;
    formatVideo: string;
    formatCarousel: string;
    formatSinglePost: string;
    formatCaption: string;
    durationLabel: string;
    durationPlaceholder: string;
    durationUnit: string;
    slidesLabel: string;
    slidesUnit: string;
    viewBreakdown: string;
    viewFullText: string;
    captionHook: string;
    captionBody: string;
    captionCta: string;
    campaignBrief: string;
    briefPlaceholder: string;
    injectMessages: string;
    selectedCount: (n: number) => string;
    generateBtn: string;
    generatingBtn: string;
    inspectPrompt: string;
    emptyTitle: string;
    emptyDesc: string;
    loadSample: string;
    saveToCalendar: string;
    savedToCalendar: string;
    openCalendar: string;
    saveModalTitle: string;
    scheduledDateLabel: string;
    statusLabel: string;
    channelLabel: string;
    saveConfirmBtn: string;
    draftStatusBadge: string;
    openInCalendarBtn: string;
    estimatedTime: (range: string) => string;
    generatingStage1: string;
    generatingStage2: string;
    generatingStage3: string;
    addBeatBtn: string;
    timestampPlaceholder: string;
    beatPlaceholder: string;
  };
  calendar: {
    title: string;
    subtitle: (brand: string) => string;
    newDraft: string;
    addContentBtn: string;
    addModalTitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    formatLabel: string;
    bodyLabel: string;
    bodyPlaceholder: string;
    saveContentBtn: string;
    backToCalendar: string;
    newContentTitle: string;
    editContentTitle: string;
    saveChangesBtn: string;
    savedChangesNotice: string;
    addSlideBtn: string;
    addBeatBtn: string;
    timestampLabel: string;
    beatLabel: string;
    visualCueLabel: string;
    voiceoverLabel: string;
    primaryCopyLabel: string;
    altHooksLabel: string;
    hashtagsLabel: string;
    hashtagsHint: string;
    carouselCaptionLabel: string;
    slideHeadlineLabel: string;
    slideBodyLabel: string;
    slideVisualLabel: string;
    notFoundTitle: string;
    notFoundDesc: string;
    today: string;
    viewCalendar: string;
    viewList: string;
    filterAll: string;
    statusDraft: string;
    statusScheduled: string;
    statusPublished: string;
    emptyTitle: string;
    emptyDesc: string;
    goToStudio: string;
    dateLabel: string;
    statusFieldLabel: string;
    channelFieldLabel: string;
    copyText: string;
    deleteItem: string;
    close: string;
  };
  landing: {
    navFeatures: string;
    navWorkflow: string;
    navPricing: string;
    signIn: string;
    tryGuest: string;
    openWorkspace: string;
    heroTag: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroFootnote: string;
    workflowHeading: string;
    workflowSub: string;
    pricingHeading: string;
    pricingSub: string;
    freeTitle: string;
    freePrice: string;
    freeDesc: string;
    freeCta: string;
    proTitle: string;
    proPrice: string;
    proDesc: string;
    proCta: string;
    footerNote: string;
  };
  login: {
    backHome: string;
    title: string;
    subtitle: string;
    googleBadge: string;
    googleTitle: string;
    googleDesc: string;
    googleBtn: string;
    googlePerks: string[];
    divider: string;
    guestBadge: string;
    guestTitle: string;
    guestDesc: string;
    guestBtn: string;
    guestPerks: string[];
    footerHint: string;
  };
  profile: {
    title: string;
    subtitle: string;
    menuLabel: string;
    signOut: string;
    accountSection: string;
    displayNameLabel: string;
    emailLabel: string;
    accountTypeLabel: string;
    savedNameNotice: string;
    planSection: string;
    planUsageLabel: string;
    brandsUsedLabel: string;
    preferencesSection: string;
    languageLabel: string;
    switchToGoogle: string;
  };
  persona: {
    sectionTitle: string;
    sectionSub: string;
    nameLabel: string;
    namePlaceholder: string;
    roleLabel: string;
    rolePlaceholder: string;
    ageLabel: string;
    agePlaceholder: string;
    locationLabel: string;
    locationPlaceholder: string;
    goalsLabel: string;
    goalsPlaceholder: string;
    painPointsLabel: string;
    painPointsPlaceholder: string;
    channelsLabel: string;
    triggersLabel: string;
    triggersPlaceholder: string;
    addBtn: string;
    overviewCardTitle: string;
    overviewEditCta: string;
    overviewEmpty: string;
    overviewSetupCta: string;
    goalsHeading: string;
    painPointsHeading: string;
    channelsHeading: string;
  };
  modals: {
    close: string;
    cancel: string;
    glossary: {
      addTermTitle: string;
      addMessageTitle: string;
      addForbiddenTitle: string;
      preferredLabel: string;
      preferredPlaceholder: string;
      avoidedLabel: string;
      avoidedPlaceholder: string;
      contextLabel: string;
      contextPlaceholder: string;
      saveTermBtn: string;
      msgTitleLabel: string;
      msgTitlePlaceholder: string;
      msgDetailLabel: string;
      msgDetailPlaceholder: string;
      saveMessageBtn: string;
      forbiddenLabel: string;
      forbiddenPlaceholder: string;
      reasonLabel: string;
      reasonPlaceholder: string;
      addListBtn: string;
      colPreferred: string;
      colAvoid: string;
      colContext: string;
      colActions: string;
      colTitle: string;
      colDetail: string;
      colBlocked: string;
      colReason: string;
      colRemove: string;
    };
    addPillar: {
      title: string;
      subtitle: string;
      titleLabel: string;
      titlePlaceholder: string;
      descLabel: string;
      descPlaceholder: string;
      onBrandLabel: string;
      onBrandPlaceholder: string;
      offBrandLabel: string;
      offBrandPlaceholder: string;
      saveBtn: string;
    };
    newBrand: {
      title: string;
      subtitle: string;
      nameLabel: string;
      namePlaceholder: string;
      descLabel: string;
      descPlaceholder: string;
      audienceLabel: string;
      audiencePlaceholder: string;
      langLabel: string;
      errorRequired: string;
      saveBtn: string;
    };
    upgrade: {
      title: string;
      subtitle: string;
      freePlan: string;
      proPlan: string;
      badgePopular: string;
      tryProBtn: string;
      footerNote: string;
      closeBtn: string;
    };
  };
}

export const DICTIONARIES: Record<UiLanguage, UiDictionary> = {
  en: {
    nav: {
      overview: "Overview",
      workflow: "Workflow",
      brandDna: "Brand DNA",
      brandDnaHint: "Voice & live preview",
      glossary: "Glossary & rules",
      glossaryHint: "Terms & forbidden list",
      checker: "Copy checker",
      checkerHint: "Check brand alignment",
      studio: "Content studio",
      studioHint: "Draft & guardrail scan",
      calendar: "Copy calendar",
      calendarHint: "Scheduled copy",
      brands: "Brands",
      newBrand: "New brand",
      untitledBrand: "Untitled brand",
      proUnlimited: "Pro Unlimited",
      freeLeft: (left, limit) => `${left} / ${limit} free left`,
      guestLeft: (left, limit) => `${left} / ${limit} guest tries left`,
      signInGoogle: "Sign in with Google",
      upgrade: "Upgrade",
      resetDemo: "Reset demo data",
      resetConfirm: "Reset demo?",
      resetBtn: "Reset",
      cancel: "Cancel",
    },
    header: {
      searchPlaceholder: (brand) => `Search ${brand} rules...`,
      noSearchMatch: (q) => `No matching rules for "${q}".`,
      free: "Free",
      guest: "Guest mode",
    },
    guestGate: {
      badge: "Guest mode",
      title: (moduleName) => `Sign in with Google to open ${moduleName}`,
      subtitle:
        "Guest mode lets you try Brand DNA and Content studio (up to 2 generations). Sign in with Google for free to unlock the full workspace.",
      unlockListTitle: "Included free with Google sign-in",
      googleCta: "Continue with Google",
      backToDna: "Go to Brand DNA",
      goToStudio: "Open Content studio",
    },
    overview: {
      draftContent: "Draft content",
      checkCopy: "Check copy",
      workflowTitle: "Start your workflow",
      workflowSubtitle:
        "Set your voice once, keep terms consistent, check existing copy, or draft new content.",
      step: (n) => `Step ${n}`,
      dnaDesc:
        "Calibrate your 4 voice sliders and review instant copy samples and Do/Don't pillars.",
      dnaCount: (n) => `${n} voice pillars saved`,
      dnaCta: "Calibrate",
      glossaryDesc:
        "Define preferred terminology, reusable key messages, and strictly blocked phrases.",
      glossaryCountPro: (n) => `${n} active rules`,
      glossaryCountFree: (n, max) => `${n} / ${max} free rules`,
      glossaryCta: "Manage rules",
      checkerDesc:
        "Paste any draft copy to check if its tone, terms, and claims align with your Brand DNA.",
      checkerCount: "Instant + AI check",
      checkerCta: "Check copy",
      studioDesc:
        "Generate scripts, carousels, and captions with automatic guardrail scanning.",
      studioCta: "Open studio",
      activeGuardrails: "Active guardrails",
      manageRules: "Manage rules",
      guardrailsSub: (brand) =>
        `Rules automatically checked for ${brand}.`,
      preferredTerms: "Preferred terminology",
      keyMessages: "Key messages",
      blockedPhrases: "Blocked phrases",
      recentDrafts: "Recent drafts",
      openStudio: "Open studio",
      recentDraftsSub: "Latest content saved in this workspace.",
      noDraftsTitle: "No drafts created yet",
      noDraftsDesc:
        "Generate your first video script, carousel, or caption in Content Studio and it will appear here.",
      startFirstDraft: "Start first draft",
    },
    brandDna: {
      title: "Brand DNA",
      subtitle: (brand) =>
        `Define how ${brand} communicates across every channel.`,
      tabVoice: "Voice & preview",
      tabPillars: "Voice pillars",
      tabPersona: "User persona",
      tabProfile: "Brand profile",
      archetypeTitle: "Brand personality",
      archetypeFramework: "Based on Jennifer Aaker's 5 dimensions of brand personality",
      locked: "Locked",
      change: "Change",
      archetypeHelp:
        "Choose a brand personality dimension from Jennifer Aaker's framework, then lock it so your team stays consistent.",
      lockArchetype: "Lock personality",
      slidersTitle: "Tone of voice dimensions",
      slidersSub:
        "Fine-tune your tone on a 1 to 5 scale. Changes update the live preview right away.",
      slidersFramework: "Based on Nielsen Norman Group's 4 dimensions of tone of voice",
      livePreviewTitle: "Live copy preview",
      livePreviewSub: "See how your slider settings sound in real scenarios.",
      copy: "Copy",
      copied: "Copied",
      nextGlossary: "Next: Glossary & rules",
      pillarsHeader: "On-brand vs. off-brand pillars",
      pillarsSub: (brand) =>
        `Concrete Do and Don't examples tailored to ${brand}.`,
      addPillar: "Add pillar",
      generateGemini: "Generate pillars",
      generating: "Generating...",
      profileTitle: "Brand profile details",
      profileSub:
        "Used as context whenever BrandRail checks or generates copy. Changes save automatically.",
      brandName: "Brand name",
      outputLanguage: "Primary output language",
      langIndonesian: "Indonesian",
      langEnglish: "English",
      langBoth: "English & Indonesian",
      copyOutputLanguage: "Copy output language",
      businessDesc: "Business & product description",
      targetAudience: "Target audience",
      brandNamePlaceholder: "e.g. Studio Karsa, Brew & Co",
      businessDescPlaceholder:
        "Describe what your brand offers, who it serves, and what makes it distinct...",
      targetAudiencePlaceholder:
        "e.g. Young professionals aged 24-35 looking for daily essentials",
      nextVoicePreview: "Next: Voice & live preview",
      nextStudio: "Next: Content studio",
      emptyPillarsTitle: "No voice pillar yet",
      emptyPillarsDesc:
        "Add a voice pillar manually or generate one tailored to your Brand DNA.",
      fillProfileFirst:
        "Add your brand name and business description in Brand profile first so AI can tailor your voice pillar.",
      pillarLimitBadge: (count, max) => `${count} / ${max} free`,
    },
    glossary: {
      title: "Glossary & rules",
      subtitle: (brand) =>
        `Manage approved terms, key messages, and blocked words for ${brand}.`,
      addTerm: "Add term",
      addMessage: "Add message",
      addList: "Add list",
      tabTerms: "Terminology",
      tabMessages: "Key messages",
      tabForbidden: "Forbidden list",
      filterPlaceholder: "Filter rules...",
      terminologyHelp:
        "Pair the exact terms your brand prefers with words to avoid (for example, use \"Client\" instead of \"User\"). BrandRail flags avoided terms automatically and replaces them in one click.",
      keyMessagesHelp:
        "Store your approved selling points and product proofs here. When drafting in Content Studio, select which key messages to weave naturally into your copy.",
      forbiddenHelp:
        "List banned words, exaggerated claims (such as \"100% guaranteed\" or \"cheapest\"), or competitor names that must never appear in your copy. BrandRail blocks them during generation and highlights violations right away.",
      emptyTerms:
        "No terminology pairs yet. Click \"Add term\" to set your first preferred vs. avoided term.",
      emptyMessages:
        "No key messages saved yet. Click \"Add message\" to store a core selling point.",
      emptyForbidden:
        "No forbidden words yet. Click \"Add list\" to block claims, buzzwords, or competitor names.",
      nextChecker: "Next: Brand alignment checker",
    },
    checker: {
      title: "Brand alignment checker",
      subtitle: (brand) =>
        `Paste any draft copy to verify whether it matches ${brand}'s Brand DNA, tone, and guardrails.`,
      inputLabel: "Your draft copy",
      inputPlaceholder:
        "Paste an Instagram caption, ad headline, email, or WhatsApp reply here...",
      contextLabel: "Channel / context (optional)",
      contextPlaceholder: "e.g. Instagram Caption, Promo Banner, Support Reply",
      loadSampleBtn: "Load sample copy",
      checkBtn: "Check alignment",
      checkingBtn: "Analyzing brand alignment...",
      autoFixBtn: "Auto-fix guardrails",
      copyFixedBtn: "Copy cleaned text",
      emptyTitle: "Check any copy against your Brand DNA",
      emptyDesc:
        "Paste copy on the left to instantly scan for forbidden words and avoided terms, plus run a full AI tone alignment audit.",
      guardrailPass: "Glossary & Forbidden List: 0 violations detected",
      guardrailFail: (n) =>
        `${n} terminology / forbidden violation${n > 1 ? "s" : ""} found`,
      aiAuditTitle: "Brand DNA voice audit",
      aiAuditSub: "Evaluated against your archetype, 4 voice sliders, and pillars.",
      alignmentScore: "Alignment score",
      dimensionMatch: "Voice dimension check",
      suggestedRewrite: "On-Brand rewrite",
      copyRewrite: "Copy rewrite",
      issuesFound: "Tone & alignment notes",
      noIssues: "No tone mismatches found. This copy aligns well with your Brand DNA.",
      missingKeyHint:
        "Instant guardrail scan is active above. AI tone scoring is temporarily unavailable right now; please try again in a moment.",
      setKeyBtn: "Set Gemini API Key",
      clearBtn: "Clear",
      scanningStatus: "Checking guardrails...",
      checkedJustNow: "Checked just now",
      ignoreBtn: "Ignore",
      ignoreRuleBtn: "Ignore recommendation",
      ignoredCount: (n) => `${n} ignored`,
      restoreBtn: "Restore",
      ignoredLabel: "Ignored rules",
      draftSavedHint: "Draft saved",
    },
    studio: {
      title: "Content studio",
      subtitle: (brand) =>
        `Draft platform copy for ${brand} with automated guardrail verification.`,
      testSample: "Test sample draft",
      platformFormat: "Platform format",
      formatVideo: "Video script",
      formatCarousel: "Carousel",
      formatSinglePost: "Single post",
      formatCaption: "Caption",
      durationLabel: "Target duration (optional)",
      durationPlaceholder: "e.g. 30",
      durationUnit: "sec",
      slidesLabel: "Number of slides",
      slidesUnit: "slides",
      viewBreakdown: "By seconds",
      viewFullText: "Full text",
      captionHook: "Opening hook",
      captionBody: "Main caption",
      captionCta: "Call to action",
      campaignBrief: "Campaign brief",
      briefPlaceholder:
        "Describe the topic, campaign goal, or product angle...",
      injectMessages: "Inject key messages",
      selectedCount: (n) => `${n} selected`,
      generateBtn: "Generate content",
      generatingBtn: "Generating content...",
      inspectPrompt: "Inspect compiled system prompt",
      emptyTitle: "Ready to draft on-brand copy",
      emptyDesc:
        "Write your campaign brief on the left, select any key messages to include, and click Generate content.",
      loadSample: "Load sample draft",
      saveToCalendar: "Save to calendar",
      savedToCalendar: "Saved in calendar",
      openCalendar: "Open copy calendar",
      saveModalTitle: "Save copy to calendar",
      scheduledDateLabel: "Publish / schedule date",
      statusLabel: "Status",
      channelLabel: "Channel",
      saveConfirmBtn: "Save to calendar",
      draftStatusBadge: "Saved as draft in calendar",
      openInCalendarBtn: "Open in calendar",
      estimatedTime: (range) => `Estimated time: ${range}`,
      generatingStage1: "Applying Brand DNA, tone sliders, and user persona",
      generatingStage2: "Drafting structured copy for your chosen format",
      generatingStage3: "Checking terminology and forbidden phrases",
      addBeatBtn: "Add timestamp & beat",
      timestampPlaceholder: "00:00 - 00:05",
      beatPlaceholder: "e.g. Hook, Body, CTA",
    },
    calendar: {
      title: "Copy calendar",
      subtitle: (brand) =>
        `View, schedule, and manage saved content created for ${brand}.`,
      newDraft: "New draft",
      addContentBtn: "Add content",
      addModalTitle: "Add content to calendar",
      titleLabel: "Title",
      titlePlaceholder: "e.g. Weekend promo post",
      formatLabel: "Format",
      bodyLabel: "Copy / content",
      bodyPlaceholder: "Write or paste your copy here...",
      saveContentBtn: "Save to calendar",
      backToCalendar: "Back to copy calendar",
      newContentTitle: "Create calendar content",
      editContentTitle: "Edit calendar content",
      saveChangesBtn: "Save draft",
      savedChangesNotice: "Saved",
      addSlideBtn: "Add slide",
      addBeatBtn: "Add timestamp & beat",
      timestampLabel: "Timestamp",
      beatLabel: "Beat",
      visualCueLabel: "Visual cue",
      voiceoverLabel: "Audio / voiceover",
      primaryCopyLabel: "Primary copy",
      altHooksLabel: "Alternative hooks",
      hashtagsLabel: "Hashtags",
      hashtagsHint: "Separate hashtags with spaces or commas",
      carouselCaptionLabel: "Companion caption",
      slideHeadlineLabel: "Slide headline",
      slideBodyLabel: "Slide body",
      slideVisualLabel: "Visual direction",
      notFoundTitle: "Content draft not found",
      notFoundDesc:
        "This item may have been deleted or belongs to a different brand.",
      today: "Today",
      viewCalendar: "Calendar",
      viewList: "List",
      filterAll: "All",
      statusDraft: "Draft",
      statusScheduled: "Scheduled",
      statusPublished: "Published",
      emptyTitle: "No saved copy in your calendar yet",
      emptyDesc:
        "Generate or edit copy in Content Studio, then click Save to calendar to plan your publishing schedule here.",
      goToStudio: "Open content studio",
      dateLabel: "Scheduled date",
      statusFieldLabel: "Status",
      channelFieldLabel: "Channel",
      copyText: "Copy text",
      deleteItem: "Delete",
      close: "Close",
    },
    landing: {
      navFeatures: "Features",
      navWorkflow: "How it works",
      navPricing: "Pricing",
      signIn: "Sign in",
      tryGuest: "Try as guest",
      openWorkspace: "Open workspace",
      heroTag: "Brand voice guardrails and content studio",
      heroTitle: "Keep every piece of copy strictly on-brand",
      heroSubtitle:
        "Define your Brand DNA once, enforce approved terminology and forbidden words automatically, check existing drafts, and schedule publish-ready content in Indonesian or English.",
      heroPrimaryCta: "Try as guest",
      heroSecondaryCta: "Sign in",
      heroFootnote: "Instant workspace access. No credit card or sign-up required.",
      workflowHeading: "Everything your team needs to keep copy on-brand",
      workflowSub:
        "Built for agencies, freelance copywriters, and growing brand teams.",
      pricingHeading: "Simple, transparent pricing",
      pricingSub: "Start exploring immediately as a guest, upgrade when your team grows.",
      freeTitle: "Free",
      freePrice: "$0",
      freeDesc: "For solo founders and freelancers calibrating their first brand.",
      freeCta: "Try free as guest",
      proTitle: "Pro",
      proPrice: "$19 / mo",
      proDesc: "For agencies and brand teams managing multiple clients and channels.",
      proCta: "Start with Pro",
      footerNote: "Editorial brand voice guardrails for modern teams.",
    },
    login: {
      backHome: "Back to home",
      title: "Sign in to BrandRail",
      subtitle: "Choose how you want to enter your workspace.",
      googleBadge: "Free",
      googleTitle: "Continue with Google",
      googleDesc: "Full access: 1 brand, 5 studio drafts/mo, free Copy checker & calendar.",
      googleBtn: "Continue with Google",
      googlePerks: [
        "1 brand profile & 1 voice pillar",
        "3 terminology, 1 key message, 3 forbidden words",
        "Free Copy checker & Copy calendar",
        "5 Content studio generations / month",
      ],
      divider: "or",
      guestBadge: "Limited preview",
      guestTitle: "Try as guest",
      guestDesc: "Overview, Brand DNA & Content studio only (max 2 generations).",
      guestBtn: "Try as guest",
      guestPerks: [
        "Overview, Brand DNA & Content studio (max 2 drafts)",
        "Glossary, Copy checker & Calendar require Google sign-in",
      ],
      footerHint: "You can sign in with Google anytime to unlock all modules.",
    },
    profile: {
      title: "Profile",
      subtitle: "Manage your account, plan quota, and workspace preferences.",
      menuLabel: "Profile",
      signOut: "Sign out",
      accountSection: "Account",
      displayNameLabel: "Display name",
      emailLabel: "Email",
      accountTypeLabel: "Session type",
      savedNameNotice: "Saved",
      planSection: "Plan & usage",
      planUsageLabel: "Content studio generations",
      brandsUsedLabel: "Brand profiles",
      preferencesSection: "Preferences",
      languageLabel: "Interface language",
      switchToGoogle: "Continue with Google (Free)",
    },
    persona: {
      sectionTitle: "Target user persona",
      sectionSub:
        "Define who you are writing for so every headline, script, and audit speaks directly to their goals and pain points. Saves automatically.",
      nameLabel: "Persona name",
      namePlaceholder: "e.g. Raka, Independent Coffee Shop Owner",
      roleLabel: "Role or segment",
      rolePlaceholder: "e.g. F&B Small Business Owner",
      ageLabel: "Age range",
      agePlaceholder: "e.g. 24-42 years old",
      locationLabel: "Location or market",
      locationPlaceholder: "e.g. Major Indonesian cities",
      goalsLabel: "Primary goals",
      goalsPlaceholder: "Add a goal and press Enter...",
      painPointsLabel: "Key pain points",
      painPointsPlaceholder: "Add a pain point and press Enter...",
      channelsLabel: "Preferred channels",
      triggersLabel: "Buying triggers and objections",
      triggersPlaceholder:
        "What convinces this persona to act or holds them back?",
      addBtn: "Add",
      overviewCardTitle: "Target user persona",
      overviewEditCta: "Edit persona",
      overviewEmpty: "No user persona built yet.",
      overviewSetupCta: "Build persona",
      goalsHeading: "Goals",
      painPointsHeading: "Pain points",
      channelsHeading: "Channels",
    },
    modals: {
      close: "Close",
      cancel: "Cancel",
      glossary: {
        addTermTitle: "Add terminology pair",
        addMessageTitle: "Add key message",
        addForbiddenTitle: "Add to forbidden list",
        preferredLabel: "Preferred term",
        preferredPlaceholder: "e.g. Partner",
        avoidedLabel: "Avoided term",
        avoidedPlaceholder: "e.g. User",
        contextLabel: "Context note",
        contextPlaceholder: "When and why to use this term...",
        saveTermBtn: "Save term",
        msgTitleLabel: "Title",
        msgTitlePlaceholder: "e.g. 5-minute shift closing",
        msgDetailLabel: "Message detail",
        msgDetailPlaceholder: "Core selling point to weave into content...",
        saveMessageBtn: "Save message",
        forbiddenLabel: "Forbidden word or phrase",
        forbiddenPlaceholder: "e.g. 100% guaranteed, cheapest",
        reasonLabel: "Policy reason",
        reasonPlaceholder: "Why this phrase is blocked...",
        addListBtn: "Add to list",
        colPreferred: "Preferred",
        colAvoid: "Avoid",
        colContext: "Context note",
        colActions: "Actions",
        colTitle: "Title",
        colDetail: "Message detail",
        colBlocked: "Blocked phrase",
        colReason: "Policy reason",
        colRemove: "Remove",
      },
      addPillar: {
        title: "Add voice pillar",
        subtitle: "Define an on-brand vs. off-brand rule for your team.",
        titleLabel: "Pillar title",
        titlePlaceholder: "e.g. Clear and grounded",
        descLabel: "Description",
        descPlaceholder: "One sentence explaining how this pillar sounds...",
        onBrandLabel: "On-brand (Do)",
        onBrandPlaceholder: "Write a natural on-brand example...",
        offBrandLabel: "Off-brand (Don't)",
        offBrandPlaceholder: "Write a contrasting off-brand example...",
        saveBtn: "Save pillar",
      },
      newBrand: {
        title: "Create new brand profile",
        subtitle:
          "Each brand keeps its own Brand DNA, user persona, glossary, and copy calendar.",
        nameLabel: "Brand name",
        namePlaceholder: "e.g. Kopi Senja, Karsa Studio",
        descLabel: "Business and product description",
        descPlaceholder: "Describe the main product and value proposition...",
        audienceLabel: "Target audience summary",
        audiencePlaceholder: "e.g. Independent cafe owners aged 25-35",
        langLabel: "Primary output language",
        errorRequired: "Brand name and business description are required.",
        saveBtn: "Save brand",
      },
      upgrade: {
        title: "Upgrade to BrandRail Pro",
        subtitle:
          "Unlock unlimited brand profiles, glossary rules, and AI generations.",
        freePlan: "Free plan",
        proPlan: "Pro plan",
        badgePopular: "Most popular",
        tryProBtn: "Activate Pro now",
        footerNote:
          "Cancel anytime. Your Brand DNA, glossary, and copy calendar stay safe.",
        closeBtn: "Close",
      },
    },
  },
  id: {
    nav: {
      overview: "Ringkasan",
      workflow: "Alur kerja",
      brandDna: "Brand DNA",
      brandDnaHint: "Nada suara & preview",
      glossary: "Glosarium & aturan",
      glossaryHint: "Istilah & daftar blokir",
      checker: "Cek kesesuaian",
      checkerHint: "Audit copy ke Brand DNA",
      studio: "Studio konten",
      studioHint: "Buat & pindai naskah",
      calendar: "Kalender copy",
      calendarHint: "Jadwal tayang",
      brands: "Brand",
      newBrand: "Brand baru",
      untitledBrand: "Brand baru",
      proUnlimited: "Pro Tanpa Batas",
      freeLeft: (left, limit) => `${left} / ${limit} kuota gratis`,
      guestLeft: (left, limit) => `${left} / ${limit} coba tamu`,
      signInGoogle: "Masuk dengan Google",
      upgrade: "Upgrade",
      resetDemo: "Reset data demo",
      resetConfirm: "Reset data demo?",
      resetBtn: "Reset",
      cancel: "Batal",
    },
    header: {
      searchPlaceholder: (brand) => `Cari aturan ${brand}...`,
      noSearchMatch: (q) => `Tidak ada aturan yang cocok untuk "${q}".`,
      free: "Gratis",
      guest: "Mode tamu",
    },
    guestGate: {
      badge: "Mode tamu",
      title: (moduleName) => `Masuk dengan Google untuk membuka ${moduleName}`,
      subtitle:
        "Mode tamu memberi akses mencoba Brand DNA dan Studio konten (maksimal 2 kali buat konten). Masuk dengan Google gratis untuk membuka semua fitur.",
      unlockListTitle: "Gratis dengan akun Google",
      googleCta: "Lanjut dengan Google",
      backToDna: "Ke Brand DNA",
      goToStudio: "Buka Studio konten",
    },
    overview: {
      draftContent: "Buat konten",
      checkCopy: "Cek copy",
      workflowTitle: "Mulai alur kerja Anda",
      workflowSubtitle:
        "Atur karakter suara sekali, jaga konsistensi istilah, periksa copy yang ada, lalu buat konten baru.",
      step: (n) => `Langkah ${n}`,
      dnaDesc:
        "Kalibrasi 4 slider nada suara dan lihat contoh copy instan serta pilar Do/Don't.",
      dnaCount: (n) => `${n} pilar suara tersimpan`,
      dnaCta: "Kalibrasi",
      glossaryDesc:
        "Tentukan istilah pilihan, pesan kunci produk, dan daftar kata terlarang.",
      glossaryCountPro: (n) => `${n} aturan aktif`,
      glossaryCountFree: (n, max) => `${n} / ${max} aturan gratis`,
      glossaryCta: "Kelola aturan",
      checkerDesc:
        "Tempel copy Anda untuk mengecek apakah nada suara dan istilahnya sudah sesuai Brand DNA.",
      checkerCount: "Cek instan + AI",
      checkerCta: "Cek copy",
      studioDesc:
        "Buat skrip video, carousel, dan caption lengkap dengan pemindai guardrail otomatis.",
      studioCta: "Buka studio",
      activeGuardrails: "Guardrail aktif",
      manageRules: "Kelola aturan",
      guardrailsSub: (brand) =>
        `Aturan yang otomatis diperiksa untuk ${brand}.`,
      preferredTerms: "Istilah pilihan",
      keyMessages: "Pesan kunci",
      blockedPhrases: "Frasa terlarang",
      recentDrafts: "Draf terbaru",
      openStudio: "Buka studio",
      recentDraftsSub: "Konten terakhir yang tersimpan di workspace ini.",
      noDraftsTitle: "Belum ada draf dibuat",
      noDraftsDesc:
        "Buat skrip video, carousel, atau caption pertama Anda di Studio Konten agar muncul di sini.",
      startFirstDraft: "Buat draf pertama",
    },
    brandDna: {
      title: "Brand DNA",
      subtitle: (brand) =>
        `Tentukan cara ${brand} berkomunikasi di setiap kanal.`,
      tabVoice: "Suara & preview",
      tabPillars: "Pilar suara",
      tabPersona: "Persona audiens",
      tabProfile: "Profil brand",
      archetypeTitle: "Kepribadian brand",
      archetypeFramework: "Berdasarkan 5 dimensi kepribadian brand Jennifer Aaker",
      locked: "Terkunci",
      change: "Ubah",
      archetypeHelp:
        "Pilih dimensi kepribadian brand dari kerangka Jennifer Aaker, lalu kunci agar nada tim tetap konsisten.",
      lockArchetype: "Kunci kepribadian",
      slidersTitle: "Dimensi nada suara",
      slidersSub:
        "Atur nada suara dari skala 1 hingga 5. Perubahan langsung memperbarui preview.",
      slidersFramework: "Berdasarkan 4 dimensi nada suara Nielsen Norman Group (NN/g)",
      livePreviewTitle: "Preview copy instan",
      livePreviewSub:
        "Lihat bagaimana pengaturan slider terdengar di skenario nyata.",
      copy: "Salin",
      copied: "Tersalin",
      nextGlossary: "Lanjut: Glosarium & aturan",
      pillarsHeader: "Pilar on-brand vs. off-brand",
      pillarsSub: (brand) =>
        `Contoh konkret Do dan Don't khusus untuk ${brand}.`,
      addPillar: "Tambah pilar",
      generateGemini: "Buat pilar otomatis",
      generating: "Sedang membuat...",
      profileTitle: "Detail profil brand",
      profileSub:
        "Digunakan sebagai konteks saat BrandRail memeriksa atau membuat copy. Tersimpan otomatis.",
      brandName: "Nama brand",
      outputLanguage: "Bahasa output utama",
      langIndonesian: "Indonesia",
      langEnglish: "Inggris",
      langBoth: "Inggris & Indonesia",
      copyOutputLanguage: "Bahasa output copy",
      businessDesc: "Deskripsi bisnis & produk",
      targetAudience: "Target audiens",
      brandNamePlaceholder: "Misal: Karsa Studio, Kopi Senja",
      businessDescPlaceholder:
        "Jelaskan produk atau layanan utama brand Anda, keunggulan, dan siapa yang dibantu...",
      targetAudiencePlaceholder:
        "Misal: Profesional muda usia 24-35 tahun yang mencari produk harian berkualitas",
      nextVoicePreview: "Lanjut: Suara & preview",
      nextStudio: "Lanjut: Studio konten",
      emptyPillarsTitle: "Belum ada pilar suara",
      emptyPillarsDesc:
        "Tambahkan pilar suara secara manual atau buat otomatis sesuai Brand DNA Anda.",
      fillProfileFirst:
        "Isi nama brand dan deskripsi bisnis di tab Profil brand terlebih dahulu agar AI bisa membuat pilar suara yang sesuai.",
      pillarLimitBadge: (count, max) => `${count} / ${max} gratis`,
    },
    glossary: {
      title: "Glosarium & aturan",
      subtitle: (brand) =>
        `Kelola istilah resmi, pesan kunci, dan kata terlarang untuk ${brand}.`,
      addTerm: "Tambah istilah",
      addMessage: "Tambah pesan",
      addList: "Tambah daftar",
      tabTerms: "Terminologi",
      tabMessages: "Pesan kunci",
      tabForbidden: "Daftar blokir",
      filterPlaceholder: "Cari aturan...",
      terminologyHelp:
        "Pasangkan istilah resmi yang dipilih brand Anda dengan kata yang harus dihindari (misal gunakan \"Klien\" alih-alih \"User\"). BrandRail otomatis menandai kata yang dihindari dan menggantinya dalam satu klik.",
      keyMessagesHelp:
        "Simpan keunggulan utama produk Anda di sini. Saat menulis di Studio Konten, pilih pesan kunci mana yang ingin disisipkan secara alami ke dalam copy.",
      forbiddenHelp:
        "Catat kata terlarang, klaim berlebihan (seperti \"dijamin 100%\" atau \"termurah\"), atau nama kompetitor yang tidak boleh muncul di copy Anda. BrandRail memblokirnya saat membuat konten dan langsung menyorot pelanggarannya.",
      emptyTerms:
        "Belum ada pasangan istilah. Klik \"Tambah istilah\" untuk membuat aturan istilah pertama Anda.",
      emptyMessages:
        "Belum ada pesan kunci tersimpan. Klik \"Tambah pesan\" untuk menyimpan keunggulan produk.",
      emptyForbidden:
        "Belum ada kata terlarang. Klik \"Tambah daftar\" untuk memblokir klaim berlebihan atau nama kompetitor.",
      nextChecker: "Lanjut: Cek kesesuaian brand",
    },
    checker: {
      title: "Cek kesesuaian brand",
      subtitle: (brand) =>
        `Tempel draf copy Anda untuk mengecek apakah sudah selaras dengan Brand DNA, nada suara, dan guardrail ${brand}.`,
      inputLabel: "Draf copy Anda",
      inputPlaceholder:
        "Tempel caption Instagram, headline iklan, email, atau balasan WhatsApp di sini...",
      contextLabel: "Kanal / konteks (opsional)",
      contextPlaceholder: "Misal: Caption Instagram, Banner Promo, Balasan Chat",
      loadSampleBtn: "Muat contoh copy",
      checkBtn: "Cek kesesuaian",
      checkingBtn: "Menganalisis kesesuaian brand...",
      autoFixBtn: "Perbaiki guardrail",
      copyFixedBtn: "Salin teks bersih",
      emptyTitle: "Periksa copy terhadap Brand DNA Anda",
      emptyDesc:
        "Tempel copy di sebelah kiri untuk memindai kata terlarang dan istilah secara instan, sekaligus menjalankan audit nada suara berbasis AI.",
      guardrailPass: "Glosarium & Daftar Blokir: 0 pelanggaran terdeteksi",
      guardrailFail: (n) =>
        `${n} pelanggaran istilah / kata terlarang ditemukan`,
      aiAuditTitle: "Audit nada suara Brand DNA",
      aiAuditSub:
        "Dievaluasi berdasarkan arketipe, 4 slider suara, dan pilar brand Anda.",
      alignmentScore: "Skor kesesuaian",
      dimensionMatch: "Pemeriksaan dimensi suara",
      suggestedRewrite: "Rekomendasi revisi On-Brand",
      copyRewrite: "Salin revisi",
      issuesFound: "Catatan nada & kesesuaian",
      noIssues:
        "Tidak ada ketidaksesuaian nada. Copy ini sudah selaras dengan Brand DNA Anda.",
      missingKeyHint:
        "Pemindai guardrail instan sudah aktif di atas. Layanan audit nada AI sedang tidak tersedia sementara; silakan coba lagi sebentar lagi.",
      setKeyBtn: "Atur Gemini API Key",
      clearBtn: "Bersihkan",
      scanningStatus: "Memeriksa guardrail...",
      checkedJustNow: "Baru saja diperiksa",
      ignoreBtn: "Abaikan",
      ignoreRuleBtn: "Abaikan rekomendasi",
      ignoredCount: (n) => `${n} diabaikan`,
      restoreBtn: "Aktifkan lagi",
      ignoredLabel: "Aturan diabaikan",
      draftSavedHint: "Draf tersimpan",
    },
    studio: {
      title: "Studio konten",
      subtitle: (brand) =>
        `Buat copy sesuai platform untuk ${brand} dengan pemeriksaan guardrail otomatis.`,
      testSample: "Uji contoh draf",
      platformFormat: "Format platform",
      formatVideo: "Skrip video",
      formatCarousel: "Carousel",
      formatSinglePost: "Single post",
      formatCaption: "Caption",
      durationLabel: "Durasi target (opsional)",
      durationPlaceholder: "Misal: 30",
      durationUnit: "detik",
      slidesLabel: "Jumlah slide",
      slidesUnit: "slide",
      viewBreakdown: "Per detik",
      viewFullText: "Teks utuh",
      captionHook: "Hook pembuka",
      captionBody: "Isi caption",
      captionCta: "Ajakan bertindak (CTA)",
      campaignBrief: "Brief kampanye",
      briefPlaceholder:
        "Ceritakan topik, tujuan kampanye, atau sudut pandang produk...",
      injectMessages: "Sisipkan pesan kunci",
      selectedCount: (n) => `${n} dipilih`,
      generateBtn: "Buat konten",
      generatingBtn: "Membuat konten...",
      inspectPrompt: "Lihat system prompt terkompilasi",
      emptyTitle: "Siap membuat copy sesuai brand",
      emptyDesc:
        "Tulis brief kampanye di sebelah kiri, pilih pesan kunci yang ingin disisipkan, lalu klik Buat konten.",
      loadSample: "Muat contoh draf",
      saveToCalendar: "Simpan ke kalender",
      savedToCalendar: "Tersimpan di kalender",
      openCalendar: "Buka kalender copy",
      saveModalTitle: "Simpan copy ke kalender",
      scheduledDateLabel: "Tanggal tayang / jadwal",
      statusLabel: "Status",
      channelLabel: "Kanal",
      saveConfirmBtn: "Simpan ke kalender",
      draftStatusBadge: "Tersimpan sebagai draf di kalender",
      openInCalendarBtn: "Buka di kalender",
      estimatedTime: (range) => `Estimasi waktu: ${range}`,
      generatingStage1: "Menerapkan Brand DNA, slider nada, dan persona audiens",
      generatingStage2: "Menyusun struktur naskah sesuai format pilihan Anda",
      generatingStage3: "Memeriksa terminologi dan daftar kata terlarang",
      addBeatBtn: "Tambah timestamp & segmen",
      timestampPlaceholder: "00:00 - 00:05",
      beatPlaceholder: "Misal: Hook, Isi, CTA",
    },
    calendar: {
      title: "Kalender copy",
      subtitle: (brand) =>
        `Lihat, jadwalkan, dan kelola semua konten tersimpan untuk ${brand}.`,
      newDraft: "Buat draf baru",
      addContentBtn: "Tambah konten",
      addModalTitle: "Tambah konten ke kalender",
      titleLabel: "Judul",
      titlePlaceholder: "Misal: Promo akhir pekan",
      formatLabel: "Format",
      bodyLabel: "Copy / isi konten",
      bodyPlaceholder: "Tulis atau tempel naskah konten Anda di sini...",
      saveContentBtn: "Simpan ke kalender",
      backToCalendar: "Kembali ke kalender copy",
      newContentTitle: "Buat konten kalender",
      editContentTitle: "Edit konten kalender",
      saveChangesBtn: "Simpan perubahan",
      savedChangesNotice: "Tersimpan",
      addSlideBtn: "Tambah slide",
      addBeatBtn: "Tambah timestamp & segmen",
      timestampLabel: "Timestamp",
      beatLabel: "Segmen",
      visualCueLabel: "Arahan visual",
      voiceoverLabel: "Audio / voiceover",
      primaryCopyLabel: "Copy utama",
      altHooksLabel: "Alternatif hook",
      hashtagsLabel: "Tagar (hashtags)",
      hashtagsHint: "Pisahkan tagar dengan spasi atau koma",
      carouselCaptionLabel: "Caption pendamping",
      slideHeadlineLabel: "Headline slide",
      slideBodyLabel: "Isi slide",
      slideVisualLabel: "Arahan visual",
      notFoundTitle: "Konten tidak ditemukan",
      notFoundDesc:
        "Konten ini mungkin sudah dihapus atau berasal dari brand lain.",
      today: "Hari ini",
      viewCalendar: "Kalender",
      viewList: "Daftar",
      filterAll: "Semua",
      statusDraft: "Draf",
      statusScheduled: "Terjadwal",
      statusPublished: "Tayang",
      emptyTitle: "Belum ada copy tersimpan di kalender",
      emptyDesc:
        "Buat atau edit konten di Studio Konten lalu klik Simpan ke kalender agar tampil di jadwal tayang Anda.",
      goToStudio: "Buka studio konten",
      dateLabel: "Tanggal jadwal",
      statusFieldLabel: "Status",
      channelFieldLabel: "Kanal",
      copyText: "Salin teks",
      deleteItem: "Hapus",
      close: "Tutup",
    },
    landing: {
      navFeatures: "Fitur",
      navWorkflow: "Cara kerja",
      navPricing: "Harga",
      signIn: "Masuk",
      tryGuest: "Coba sebagai tamu",
      openWorkspace: "Buka workspace",
      heroTag: "Guardrail nada brand dan studio konten",
      heroTitle: "Pastikan setiap copy selalu selaras dengan karakter brand Anda",
      heroSubtitle:
        "Atur Brand DNA sekali, terapkan istilah resmi dan daftar kata terlarang secara otomatis, audit draf yang ada, lalu jadwalkan konten siap tayang dalam Bahasa Indonesia maupun Inggris.",
      heroPrimaryCta: "Coba sebagai tamu",
      heroSecondaryCta: "Masuk",
      heroFootnote: "Akses workspace instan. Tanpa kartu kredit atau pendaftaran.",
      workflowHeading: "Semua panduan suara dan jadwal konten di satu tempat",
      workflowSub:
        "Dirancang untuk agensi, copywriter lepas, dan tim brand modern.",
      pricingHeading: "Harga sederhana dan transparan",
      pricingSub: "Coba langsung sebagai tamu, upgrade saat tim dan klien Anda bertambah.",
      freeTitle: "Gratis",
      freePrice: "Rp 0",
      freeDesc: "Untuk founder dan freelancer yang mengelola brand pertama mereka.",
      freeCta: "Coba gratis sebagai tamu",
      proTitle: "Pro",
      proPrice: "Rp 299rb / bln",
      proDesc: "Untuk agensi dan tim brand yang menangani banyak klien dan kanal.",
      proCta: "Mulai paket Pro",
      footerNote: "Guardrail nada suara editorial untuk tim brand modern.",
    },
    login: {
      backHome: "Kembali ke beranda",
      title: "Masuk ke BrandRail",
      subtitle: "Pilih cara masuk ke workspace Anda.",
      googleBadge: "Gratis",
      googleTitle: "Lanjut dengan Google",
      googleDesc: "Akses penuh: 1 brand, 5 konten studio/bln, Cek kesesuaian & kalender gratis.",
      googleBtn: "Lanjut dengan Google",
      googlePerks: [
        "1 profil brand & 1 pilar suara",
        "3 terminologi, 1 pesan kunci, 3 kata terlarang",
        "Cek kesesuaian & Kalender copy gratis",
        "5 generasi Studio konten / bulan",
      ],
      divider: "atau",
      guestBadge: "Pratinjau terbatas",
      guestTitle: "Coba sebagai tamu",
      guestDesc: "Hanya Ringkasan, Brand DNA & Studio konten (maks. 2 konten).",
      guestBtn: "Coba sebagai tamu",
      guestPerks: [
        "Ringkasan, Brand DNA & Studio konten (maks. 2 konten)",
        "Glosarium, Cek kesesuaian & Kalender butuh masuk Google",
      ],
      footerHint:
        "Anda dapat masuk dengan Google kapan saja untuk membuka semua fitur.",
    },
    profile: {
      title: "Profil",
      subtitle: "Kelola akun, kuota paket, dan preferensi workspace Anda.",
      menuLabel: "Profil",
      signOut: "Keluar",
      accountSection: "Akun",
      displayNameLabel: "Nama tampilan",
      emailLabel: "Email",
      accountTypeLabel: "Jenis sesi",
      savedNameNotice: "Tersimpan",
      planSection: "Paket & pemakaian",
      planUsageLabel: "Generasi Studio konten",
      brandsUsedLabel: "Profil brand",
      preferencesSection: "Preferensi",
      languageLabel: "Bahasa antarmuka",
      switchToGoogle: "Lanjut dengan Google (Gratis)",
    },
    persona: {
      sectionTitle: "Persona audiens target",
      sectionSub:
        "Rinci siapa yang Anda sapa agar setiap headline, skrip, dan hasil audit menyentuh kebutuhan serta kendala mereka. Tersimpan otomatis.",
      nameLabel: "Nama persona",
      namePlaceholder: "Misal: Raka, Pemilik Kedai Kopi Mandiri",
      roleLabel: "Peran atau segmen",
      rolePlaceholder: "Misal: Pemilik UMKM F&B",
      ageLabel: "Rentang usia",
      agePlaceholder: "Misal: 24-42 tahun",
      locationLabel: "Lokasi atau pasar",
      locationPlaceholder: "Misal: Kota besar & penyangga di Indonesia",
      goalsLabel: "Tujuan utama",
      goalsPlaceholder: "Tambah tujuan lalu tekan Enter...",
      painPointsLabel: "Kendala utama",
      painPointsPlaceholder: "Tambah kendala lalu tekan Enter...",
      channelsLabel: "Kanal utama",
      triggersLabel: "Pemicu keputusan dan keraguan",
      triggersPlaceholder:
        "Apa yang membuat persona ini yakin atau ragu sebelum membeli?",
      addBtn: "Tambah",
      overviewCardTitle: "Persona audiens target",
      overviewEditCta: "Ubah persona",
      overviewEmpty: "Persona audiens belum diisi.",
      overviewSetupCta: "Buat persona",
      goalsHeading: "Tujuan",
      painPointsHeading: "Kendala",
      channelsHeading: "Kanal",
    },
    modals: {
      close: "Tutup",
      cancel: "Batal",
      glossary: {
        addTermTitle: "Tambah pasangan istilah",
        addMessageTitle: "Tambah pesan kunci",
        addForbiddenTitle: "Tambah ke daftar blokir",
        preferredLabel: "Istilah pilihan",
        preferredPlaceholder: "Misal: Klien",
        avoidedLabel: "Istilah yang dihindari",
        avoidedPlaceholder: "Misal: User",
        contextLabel: "Catatan konteks",
        contextPlaceholder: "Kapan dan mengapa istilah ini digunakan...",
        saveTermBtn: "Simpan istilah",
        msgTitleLabel: "Judul",
        msgTitlePlaceholder: "Misal: Tutup buku 5 menit",
        msgDetailLabel: "Detail pesan",
        msgDetailPlaceholder:
          "Keunggulan utama produk untuk disisipkan di konten...",
        saveMessageBtn: "Simpan pesan",
        forbiddenLabel: "Kata atau frasa terlarang",
        forbiddenPlaceholder: "Misal: dijamin 100%, termurah",
        reasonLabel: "Alasan kebijakan",
        reasonPlaceholder: "Mengapa frasa ini diblokir...",
        addListBtn: "Tambah ke daftar",
        colPreferred: "Istilah pilihan",
        colAvoid: "Hindari",
        colContext: "Catatan konteks",
        colActions: "Aksi",
        colTitle: "Judul",
        colDetail: "Detail pesan",
        colBlocked: "Frasa terlarang",
        colReason: "Alasan kebijakan",
        colRemove: "Hapus",
      },
      addPillar: {
        title: "Tambah pilar suara",
        subtitle: "Buat panduan contoh on-brand dan off-brand untuk tim Anda.",
        titleLabel: "Judul pilar",
        titlePlaceholder: "Misal: Praktis dan membumi",
        descLabel: "Deskripsi",
        descPlaceholder: "Satu kalimat yang menjelaskan karakter pilar ini...",
        onBrandLabel: "On-brand (Lakukan)",
        onBrandPlaceholder: "Tulis contoh kalimat yang sesuai brand...",
        offBrandLabel: "Off-brand (Hindari)",
        offBrandPlaceholder: "Tulis contoh kalimat yang perlu dihindari...",
        saveBtn: "Simpan pilar",
      },
      newBrand: {
        title: "Buat profil brand baru",
        subtitle:
          "Setiap brand memiliki Brand DNA, persona audiens, glosarium, dan kalender copy terpisah.",
        nameLabel: "Nama brand",
        namePlaceholder: "Misal: Kopi Senja, Karsa Studio",
        descLabel: "Deskripsi bisnis dan produk",
        descPlaceholder: "Jelaskan produk utama dan nilai jual brand...",
        audienceLabel: "Ringkasan target audiens",
        audiencePlaceholder: "Misal: Pemilik kedai kopi usia 25-35 tahun",
        langLabel: "Bahasa output utama",
        errorRequired: "Nama brand dan deskripsi bisnis wajib diisi.",
        saveBtn: "Simpan brand",
      },
      upgrade: {
        title: "Upgrade ke BrandRail Pro",
        subtitle:
          "Buka profil brand, aturan glosarium, dan generasi AI tanpa batas.",
        freePlan: "Paket Gratis",
        proPlan: "Paket Pro",
        badgePopular: "Paling populer",
        tryProBtn: "Aktifkan Pro sekarang",
        footerNote:
          "Batalkan kapan saja. Brand DNA, glosarium, dan kalender copy Anda tetap aman.",
        closeBtn: "Tutup",
      },
    },
  },
};
