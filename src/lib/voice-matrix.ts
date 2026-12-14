import { ArchetypeId, OutputLanguage, VoiceDimensions } from "@/types/brandrail";

export interface BrandArchetypePreset {
  id: ArchetypeId;
  name: string;
  subtitleId: string;
  subtitleEn: string;
  badge: string;
  dimensions: VoiceDimensions;
}

export const BRAND_ARCHETYPES: BrandArchetypePreset[] = [
  {
    id: "trusted_expert",
    name: "The Trusted Expert",
    subtitleId: "Kredibel, jernih, terstruktur, dan berbasis keahlian.",
    subtitleEn: "Credible, clear, structured, and authoritative.",
    badge: "Kredibel",
    dimensions: {
      formality: 2,
      humor: 1,
      enthusiasm: 2,
      directness: 3,
    },
  },
  {
    id: "witty_neighbor",
    name: "The Witty Neighbor",
    subtitleId: "Hangat, akrab, ringan, dan punya selera humor halus.",
    subtitleEn: "Warm, conversational, lightly humorous.",
    badge: "Akrab",
    dimensions: {
      formality: 4,
      humor: 4,
      enthusiasm: 4,
      directness: 3,
    },
  },
  {
    id: "bold_challenger",
    name: "The Bold Challenger",
    subtitleId: "Lugas, tajam, berani menantang kebiasaan lama.",
    subtitleEn: "Direct, punchy, contrarian.",
    badge: "Tegas",
    dimensions: {
      formality: 3,
      humor: 2,
      enthusiasm: 4,
      directness: 5,
    },
  },
  {
    id: "empathetic_guide",
    name: "The Empathetic Guide",
    subtitleId: "Suportif, tenang, menenangkan kekhawatiran pelanggan.",
    subtitleEn: "Supportive, calm, reassuring.",
    badge: "Empatik",
    dimensions: {
      formality: 3,
      humor: 2,
      enthusiasm: 2,
      directness: 1,
    },
  },
];

export interface VoiceSliderConfig {
  key: keyof VoiceDimensions;
  leftLabel: string;
  rightLabel: string;
  leftTag: string;
  rightTag: string;
}

export const VOICE_SLIDERS: VoiceSliderConfig[] = [
  {
    key: "formality",
    leftLabel: "Formal",
    rightLabel: "Kasual / Santai",
    leftTag: "1 · Profesional & Baku",
    rightTag: "5 · Hangat & Percakapan",
  },
  {
    key: "humor",
    leftLabel: "Serius",
    rightLabel: "Humoris / Playful",
    leftTag: "1 · Lurus & Faktual",
    rightTag: "5 · Cerdas & Playful",
  },
  {
    key: "enthusiasm",
    leftLabel: "Tenang / Objektif",
    rightLabel: "Antusias / Ekspresif",
    leftTag: "1 · Kalem & Terukur",
    rightTag: "5 · Energik & Ekspresif",
  },
  {
    key: "directness",
    leftLabel: "Hormat / Melayani",
    rightLabel: "Tegas / Blak-blakan",
    leftTag: "1 · Lembut & Akomodatif",
    rightTag: "5 · Lugas & To-the-point",
  },
];

export interface PreviewCopyCard {
  id: "promo" | "tip" | "apology";
  category: string;
  headline: string;
  body: string;
  toneTags: string[];
}

function band(score: number): "low" | "mid" | "high" {
  if (score <= 2) return "low";
  if (score === 3) return "mid";
  return "high";
}

export function generateInstantVoicePreview(
  brandName: string,
  dimensions: VoiceDimensions,
  language: OutputLanguage
): PreviewCopyCard[] {
  const safeBrand = brandName.trim() || "BrandAnda";
  const f = band(dimensions.formality);
  const h = band(dimensions.humor);
  const e = band(dimensions.enthusiasm);
  const d = band(dimensions.directness);

  if (language === "en") {
    const promoOpener = {
      low: `Introducing ${safeBrand}'s Q4 workflow update.`,
      mid: `Meet the faster way to run daily operations with ${safeBrand}.`,
      high: `Still wrestling with messy spreadsheets? ${safeBrand} just fixed that.`,
    }[f];

    const promoWit = {
      low: "Built to reduce manual reconciliation errors across every shift.",
      mid: "No drama, no mystery tabs: just clean numbers before you lock up.",
      high: "Your late-night calculator deserves an early retirement.",
    }[h];

    const promoClose = {
      low:
        d === "high"
          ? "Switch today and cut closing time in half."
          : "Explore how our team can support your transition.",
      mid:
        d === "high"
          ? "Try it this week, and feel the difference on day one."
          : "Start a guided walkthrough whenever your team is ready.",
      high:
        d === "high"
          ? `Move to ${safeBrand} now and reclaim your evenings!`
          : `Ready for smoother closing hours? ${safeBrand} is right here with you!`,
    }[e];

    const tipLead = {
      low: "Operational Tip:",
      mid: "Quick habit worth trying:",
      high: "Pro move for busy days:",
    }[f];

    const tipBody = {
      low: "Reconcile cash and digital payments at shift handover rather than week-end.",
      mid: "Log stock adjustments right when deliveries arrive. Your future self will thank you.",
      high: "Stop guessing how much milk is left by eyeballing the fridge; let auto-deduct handle it.",
    }[d];

    const tipFlavor = {
      low:
        e === "high"
          ? "Consistent daily habits create extraordinary clarity!"
          : "Consistent 5-minute checks prevent compounding discrepancies.",
      mid:
        e === "high"
          ? "Five calm minutes today saves a massive headache on Sunday!"
          : "Five minutes now saves an hour of detective work on Sunday.",
      high:
        e === "high"
          ? "Zero detective work, more time for coffee!"
          : "Less spreadsheet archaeology, more time for an actual lunch break.",
    }[h];

    const apologyGreeting = {
      low: `Dear Partner, we sincerely apologize for the delay in syncing your ${safeBrand} report.`,
      mid: `Hi there, we're sorry your ${safeBrand} report took longer than usual to sync.`,
      high: `Hey Partner, quick heads-up: our sync hit a speed bump, and that's on us.`,
    }[f];

    const apologyAction = {
      low: "We deeply appreciate your patience while our engineers carefully restore full speed.",
      mid: "Our engineering team is actively resolving the queue right now.",
      high: "We've isolated the bottleneck and are pushing the fix immediately.",
    }[d];

    const apologyClosing = {
      low:
        h === "high"
          ? "Everything will be back to normal shortly, so no need to refresh 40 times."
          : "We will notify you the moment normal performance resumes.",
      mid:
        e === "high"
          ? "Thank you so much for sticking with us. We're right on it!"
          : "Thank you for bearing with us; we'll update you shortly.",
      high:
        h === "high"
          ? "Hang tight, we're bringing your dashboard back up to speed right away!"
          : "Thanks for your trust. Your data is safe and syncing shortly!",
    }[e];

    return [
      {
        id: "promo",
        category: "1 · Product Promo Hook",
        headline: promoOpener,
        body: `${promoWit} ${promoClose}`,
        toneTags: [`Formality ${dimensions.formality}/5`, `Directness ${dimensions.directness}/5`],
      },
      {
        id: "tip",
        category: "2 · Educational Tip",
        headline: tipLead,
        body: `${tipBody} ${tipFlavor}`,
        toneTags: [`Humor ${dimensions.humor}/5`, `Enthusiasm ${dimensions.enthusiasm}/5`],
      },
      {
        id: "apology",
        category: "3 · Delay / Apology Response",
        headline: apologyGreeting,
        body: `${apologyAction} ${apologyClosing}`,
        toneTags: [`Formality ${dimensions.formality}/5`, `Directness ${dimensions.directness}/5`],
      },
    ];
  }

  // Indonesian copy variations
  const idPromoHeadline = {
    low: `Perkenalkan pembaruan operasional terbaru dari ${safeBrand}.`,
    mid: `Cara lebih rapi mengelola operasional harian bersama ${safeBrand}.`,
    high: `Masih tutup buku lembur tiap malam? ${safeBrand} bereskan dalam 5 menit.`,
  }[f];

  const idPromoMiddle = {
    low: "Dirancang untuk meminimalkan selisih pencatatan di setiap pergantian shift.",
    mid: "Tanpa tab Excel berlapis: semua angka sudah rapi sebelum pintu toko ditutup.",
    high: "Kasihan kalkulator di meja kasir, waktunya dikasih pensiun dini.",
  }[h];

  const idPromoClose = {
    low:
      d === "high"
        ? "Beralih sekarang dan pangkas waktu rekap harian hingga separuhnya."
        : "Jadwalkan sesi perkenalan bersama tim kami sesuai kesiapan bisnis Anda.",
    mid:
      d === "high"
        ? "Coba minggu ini dan langsung rasakan bedanya di hari pertama."
        : "Mulai pelan-pelan bersama Tim Pendamping kami kapan pun Anda siap.",
    high:
      d === "high"
        ? `Pakai ${safeBrand} sekarang dan rebut kembali waktu istirahat malam Anda!`
        : `Siap tutup kasir lebih tenang hari ini? ${safeBrand} siap menemani langkah bisnis Anda!`,
  }[e];

  const idTipHeadline = {
    low: "Catatan Operasional:",
    mid: "Kebiasaan kecil yang berdampak besar:",
    high: "Trik simpel biar shift sore anti drama:",
  }[f];

  const idTipCore = {
    low: "Lakukan pencocokan kas tunai dan pembayaran digital setiap pergantian shift, bukan menunggu akhir pekan.",
    mid: "Biasakan mencatat stok masuk tepat saat barang tiba agar selisih gudang tidak menumpuk.",
    high: "Berhenti menebak sisa bahan baku pakai insting; biarkan sistem memotong takaran otomatis tiap transaksi.",
  }[d];

  const idTipTail = {
    low:
      e === "high"
        ? "Kebiasaan rapi 5 menit setiap hari membawa ketenangan luar biasa!"
        : "Pengecekan rutin lima menit mencegah selisih berantai di akhir bulan.",
    mid:
      e === "high"
        ? "Lima menit santai hari ini menyelamatkan akhir pekan Anda dari pusing massal!"
        : "Lima menit hari ini menghemat satu jam kerja detektif di hari Minggu.",
    high:
      e === "high"
        ? "Nol drama selisih, lebih banyak waktu buat ngopi santai!"
        : "Lebih sedikit arkeologi struk kertas, lebih banyak waktu buat istirahat beneran.",
  }[h];

  const idApologyHeadline = {
    low: `Kepada Rekan Mitra, kami memohon maaf atas keterlambatan sinkronisasi laporan ${safeBrand}.`,
    mid: `Halo Rekan Mitra, mohon maaf proses sinkronisasi laporan ${safeBrand} sedikit melambat.`,
    high: `Hai Rekan Mitra, info cepat: sinkronisasi kami lagi tersendat, dan ini tanggung jawab kami sepenuhnya.`,
  }[f];

  const idApologyMiddle = {
    low: "Kami sangat menghargai kesabaran Anda sementara tim teknis kami memulihkan kinerja secara bertahap.",
    mid: "Tim teknis kami sedang menangani antrean data ini secara aktif sekarang juga.",
    high: "Akar masalahnya sudah kami temukan dan perbaikan sedang langsung kami dorong saat ini.",
  }[d];

  const idApologyTail = {
    low:
      h === "high"
        ? "Sebentar lagi kembali ngebut, tidak perlu tekan refresh empat puluh kali ya."
        : "Kami akan segera mengabarkan begitu seluruh layanan kembali berjalan normal.",
    mid:
      e === "high"
        ? "Terima kasih banyak sudah sabar menunggu. Kami sedang membereskannya!"
        : "Terima kasih atas pengertiannya, kami segera beri kabar pembaruan.",
    high:
      h === "high"
        ? "Tunggu sebentar ya, dashboard Anda sedang kami jemput kembali ke kecepatan penuh!"
        : "Terima kasih atas kepercayaannya. Data transaksi Anda aman dan segera tersinkron!",
  }[e];

  return [
    {
      id: "promo",
      category: "1 · Hook Promo Produk",
      headline: idPromoHeadline,
      body: `${idPromoMiddle} ${idPromoClose}`,
      toneTags: [
        `Formalitas ${dimensions.formality}/5`,
        `Ketegasan ${dimensions.directness}/5`,
      ],
    },
    {
      id: "tip",
      category: "2 · Tips Edukatif",
      headline: idTipHeadline,
      body: `${idTipCore} ${idTipTail}`,
      toneTags: [
        `Humor ${dimensions.humor}/5`,
        `Antusiasme ${dimensions.enthusiasm}/5`,
      ],
    },
    {
      id: "apology",
      category: "3 · Respons Keterlambatan / Maaf",
      headline: idApologyHeadline,
      body: `${idApologyMiddle} ${idApologyTail}`,
      toneTags: [
        `Formalitas ${dimensions.formality}/5`,
        `Ketegasan ${dimensions.directness}/5`,
      ],
    },
  ];
}
