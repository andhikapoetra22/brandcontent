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
    proUnlimited: string;
    freeLeft: (left: number, limit: number) => string;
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
    tabProfile: string;
    archetypeTitle: string;
    locked: string;
    change: string;
    archetypeHelp: string;
    lockArchetype: string;
    slidersTitle: string;
    slidersSub: string;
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
    keyMessagesHelp: string;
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
  };
  studio: {
    title: string;
    subtitle: (brand: string) => string;
    testSample: string;
    platformFormat: string;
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
  };
  calendar: {
    title: string;
    subtitle: (brand: string) => string;
    newDraft: string;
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
    guestBadge: string;
    guestTitle: string;
    guestDesc: string;
    guestBtn: string;
    divider: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signInBtn: string;
    footerHint: string;
  };
}

export const DICTIONARIES: Record<UiLanguage, UiDictionary> = {
  en: {
    nav: {
      overview: "Overview",
      workflow: "Workflow",
      brandDna: "Brand DNA",
      brandDnaHint: "Voice & live preview",
      glossary: "Glossary & Rules",
      glossaryHint: "Terms & forbidden list",
      checker: "Copy Checker",
      checkerHint: "Check brand alignment",
      studio: "Content Studio",
      studioHint: "Draft & guardrail scan",
      calendar: "Copy Calendar",
      calendarHint: "Scheduled copy",
      brands: "Brands",
      newBrand: "New brand",
      proUnlimited: "Pro Unlimited",
      freeLeft: (left, limit) => `${left} / ${limit} free left`,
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
      tabVoice: "Voice & Preview",
      tabPillars: "Voice Pillars",
      tabProfile: "Brand Profile",
      archetypeTitle: "Brand archetype",
      locked: "Locked",
      change: "Change",
      archetypeHelp:
        "Choose a baseline personality, then lock it so your team does not change it by accident.",
      lockArchetype: "Lock archetype",
      slidersTitle: "Voice tone sliders",
      slidersSub:
        "Fine-tune your tone on a 1 to 5 scale. Changes update the live preview instantly.",
      livePreviewTitle: "Live copy preview",
      livePreviewSub: "See how your slider settings sound in real scenarios.",
      copy: "Copy",
      copied: "Copied",
      nextGlossary: "Next: Glossary & Rules",
      pillarsHeader: "On-Brand vs. Off-Brand pillars",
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
    },
    glossary: {
      title: "Glossary & Rules",
      subtitle: (brand) =>
        `Manage approved terms, key messages, and blocked words for ${brand}.`,
      addTerm: "Add term",
      addMessage: "Add message",
      addList: "Add list",
      tabTerms: "Terminology",
      tabMessages: "Key messages",
      tabForbidden: "Forbidden list",
      filterPlaceholder: "Filter rules...",
      keyMessagesHelp:
        "Store your approved selling points and product proofs here. When drafting in Content Studio, select which key messages to weave naturally into your copy.",
      nextChecker: "Next: Brand Alignment Checker",
    },
    checker: {
      title: "Brand Alignment Checker",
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
      aiAuditTitle: "Brand DNA Voice Audit",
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
    },
    studio: {
      title: "Content Studio",
      subtitle: (brand) =>
        `Draft platform copy for ${brand} with automated guardrail verification.`,
      testSample: "Test sample draft",
      platformFormat: "Platform format",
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
      openCalendar: "Open Copy Calendar",
      saveModalTitle: "Save copy to calendar",
      scheduledDateLabel: "Publish / schedule date",
      statusLabel: "Status",
      channelLabel: "Channel",
      saveConfirmBtn: "Save to calendar",
    },
    calendar: {
      title: "Copy Calendar",
      subtitle: (brand) =>
        `View, schedule, and manage saved content created for ${brand}.`,
      newDraft: "New draft",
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
      goToStudio: "Open Content Studio",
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
      tryGuest: "Try as Guest",
      openWorkspace: "Open Workspace",
      heroTag: "Brand Voice Guardrails & Content Studio",
      heroTitle: "Keep every piece of copy strictly on-brand.",
      heroSubtitle:
        "Define your Brand DNA once, enforce approved terminology and forbidden words automatically, check existing drafts, and schedule publish-ready content in Indonesian or English.",
      heroPrimaryCta: "Try as Guest",
      heroSecondaryCta: "Sign in",
      heroFootnote: "Instant workspace access. No credit card or sign-up required.",
      workflowHeading: "One calm workspace from voice rules to publish calendar",
      workflowSub:
        "Built for agencies, freelance copywriters, and growing brand teams.",
      pricingHeading: "Simple, transparent pricing",
      pricingSub: "Start exploring immediately as a guest, upgrade when your team grows.",
      freeTitle: "Free",
      freePrice: "$0",
      freeDesc: "For solo founders and freelancers calibrating their first brand.",
      freeCta: "Try Free as Guest",
      proTitle: "Pro",
      proPrice: "$19 / mo",
      proDesc: "For agencies and brand teams managing multiple clients and channels.",
      proCta: "Start with Pro",
      footerNote: "Editorial brand voice guardrails for modern teams.",
    },
    login: {
      backHome: "Back to home",
      title: "Sign in to BrandRail",
      subtitle: "Jump straight in as a guest to explore the full workspace, or sign in with your email.",
      guestBadge: "Recommended to try first",
      guestTitle: "Continue as Guest",
      guestDesc: "Explore Brand DNA, Glossary, Copy Checker, Content Studio, and Copy Calendar instantly with pre-loaded workspace data.",
      guestBtn: "Enter workspace as Guest",
      divider: "or sign in with email",
      emailLabel: "Work email",
      emailPlaceholder: "you@agency.com",
      passwordLabel: "Password",
      passwordPlaceholder: "Enter your password",
      signInBtn: "Sign in",
      footerHint: "You can switch from Guest to a full account anytime.",
    },
  },
  id: {
    nav: {
      overview: "Ringkasan",
      workflow: "Alur Kerja",
      brandDna: "Brand DNA",
      brandDnaHint: "Nada suara & preview",
      glossary: "Glosarium & Aturan",
      glossaryHint: "Istilah & daftar blokir",
      checker: "Cek Kesesuaian",
      checkerHint: "Audit copy ke Brand DNA",
      studio: "Studio Konten",
      studioHint: "Buat & pindai naskah",
      calendar: "Kalender Copy",
      calendarHint: "Jadwal tayang",
      brands: "Brand",
      newBrand: "Brand baru",
      proUnlimited: "Pro Tanpa Batas",
      freeLeft: (left, limit) => `${left} / ${limit} kuota gratis`,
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
      tabVoice: "Suara & Preview",
      tabPillars: "Pilar Suara",
      tabProfile: "Profil Brand",
      archetypeTitle: "Arketipe brand",
      locked: "Terkunci",
      change: "Ubah",
      archetypeHelp:
        "Pilih kepribadian dasar lalu kunci agar tidak berubah secara tidak sengaja.",
      lockArchetype: "Kunci arketipe",
      slidersTitle: "Slider nada suara",
      slidersSub:
        "Atur nada suara dari skala 1 hingga 5. Perubahan langsung memperbarui preview.",
      livePreviewTitle: "Preview copy instan",
      livePreviewSub:
        "Lihat bagaimana pengaturan slider terdengar di skenario nyata.",
      copy: "Salin",
      copied: "Tersalin",
      nextGlossary: "Lanjut: Glosarium & Aturan",
      pillarsHeader: "Pilar On-Brand vs. Off-Brand",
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
    },
    glossary: {
      title: "Glosarium & Aturan",
      subtitle: (brand) =>
        `Kelola istilah resmi, pesan kunci, dan kata terlarang untuk ${brand}.`,
      addTerm: "Tambah istilah",
      addMessage: "Tambah pesan",
      addList: "Tambah daftar",
      tabTerms: "Terminologi",
      tabMessages: "Pesan kunci",
      tabForbidden: "Daftar blokir",
      filterPlaceholder: "Cari aturan...",
      keyMessagesHelp:
        "Simpan keunggulan utama produk Anda di sini. Saat menulis di Studio Konten, pilih pesan kunci mana yang ingin disisipkan secara alami ke dalam copy.",
      nextChecker: "Lanjut: Cek Kesesuaian Brand",
    },
    checker: {
      title: "Cek Kesesuaian Brand",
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
      aiAuditTitle: "Audit Nada Suara Brand DNA",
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
    },
    studio: {
      title: "Studio Konten",
      subtitle: (brand) =>
        `Buat copy sesuai platform untuk ${brand} dengan pemeriksaan guardrail otomatis.`,
      testSample: "Uji contoh draf",
      platformFormat: "Format platform",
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
      openCalendar: "Buka Kalender Copy",
      saveModalTitle: "Simpan copy ke kalender",
      scheduledDateLabel: "Tanggal tayang / jadwal",
      statusLabel: "Status",
      channelLabel: "Kanal",
      saveConfirmBtn: "Simpan ke kalender",
    },
    calendar: {
      title: "Kalender Copy",
      subtitle: (brand) =>
        `Lihat, jadwalkan, dan kelola semua konten tersimpan untuk ${brand}.`,
      newDraft: "Buat draf baru",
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
      goToStudio: "Buka Studio Konten",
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
      tryGuest: "Coba sebagai Tamu",
      openWorkspace: "Buka Workspace",
      heroTag: "Guardrail Nada Brand & Studio Konten",
      heroTitle: "Pastikan setiap copy selalu selaras dengan karakter brand Anda.",
      heroSubtitle:
        "Atur Brand DNA sekali, terapkan istilah resmi dan daftar kata terlarang secara otomatis, audit draf yang ada, lalu jadwalkan konten siap tayang dalam Bahasa Indonesia maupun Inggris.",
      heroPrimaryCta: "Coba sebagai Tamu",
      heroSecondaryCta: "Masuk",
      heroFootnote: "Akses workspace instan. Tanpa kartu kredit atau pendaftaran.",
      workflowHeading: "Satu workspace rapi dari panduan suara hingga kalender tayang",
      workflowSub:
        "Dirancang untuk agensi, copywriter lepas, dan tim brand modern.",
      pricingHeading: "Harga sederhana dan transparan",
      pricingSub: "Coba langsung sebagai tamu, upgrade saat tim dan klien Anda bertambah.",
      freeTitle: "Gratis",
      freePrice: "Rp 0",
      freeDesc: "Untuk founder dan freelancer yang mengelola brand pertama mereka.",
      freeCta: "Coba Gratis sebagai Tamu",
      proTitle: "Pro",
      proPrice: "Rp 299rb / bln",
      proDesc: "Untuk agensi dan tim brand yang menangani banyak klien dan kanal.",
      proCta: "Mulai paket Pro",
      footerNote: "Guardrail nada suara editorial untuk tim brand modern.",
    },
    login: {
      backHome: "Kembali ke beranda",
      title: "Masuk ke BrandRail",
      subtitle: "Langsung coba semua fitur sebagai tamu, atau masuk menggunakan email Anda.",
      guestBadge: "Disarankan untuk mencoba",
      guestTitle: "Lanjut sebagai Tamu",
      guestDesc: "Coba Brand DNA, Glosarium, Cek Kesesuaian, Studio Konten, dan Kalender Copy secara instan tanpa perlu daftar akun.",
      guestBtn: "Masuk sebagai Tamu",
      divider: "atau masuk dengan email",
      emailLabel: "Email kerja",
      emailPlaceholder: "nama@agensi.com",
      passwordLabel: "Kata sandi",
      passwordPlaceholder: "Masukkan kata sandi",
      signInBtn: "Masuk",
      footerHint: "Anda dapat beralih dari mode Tamu ke akun penuh kapan saja.",
    },
  },
};
