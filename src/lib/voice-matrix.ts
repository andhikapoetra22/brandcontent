import { ArchetypeId, OutputLanguage, VoiceDimensions } from "@/types/brandrail";

export interface BrandArchetypePreset {
  id: ArchetypeId;
  name: string;
  nameId: string;
  facetsEn: string[];
  facetsId: string[];
  subtitleId: string;
  subtitleEn: string;
  dimensions: VoiceDimensions;
}

/**
 * Jennifer Aaker (1997) - Dimensions of Brand Personality
 */
export const BRAND_ARCHETYPES: BrandArchetypePreset[] = [
  {
    id: "sincerity",
    name: "Sincerity",
    nameId: "Sincerity (Ketulusan)",
    facetsEn: ["Down-to-Earth", "Honest", "Wholesome", "Cheerful"],
    facetsId: ["Membumi", "Jujur", "Tulus", "Ceria & Ramah"],
    subtitleEn:
      "Down-to-earth, family-oriented, honest, real, wholesome, original, and friendly.",
    subtitleId:
      "Membumi, jujur, tulus, apa adanya, orisinal, hangat, dan bersahabat.",
    dimensions: {
      formality: 4,
      humor: 3,
      enthusiasm: 3,
      directness: 1,
    },
  },
  {
    id: "excitement",
    name: "Excitement",
    nameId: "Excitement (Antusiasme)",
    facetsEn: ["Daring", "Spirited", "Imaginative", "Up-to-date"],
    facetsId: ["Berani", "Bersemangat", "Imajinatif", "Kekinian"],
    subtitleEn:
      "Daring, trendy, spirited, cool, young, imaginative, unique, independent, and contemporary.",
    subtitleId:
      "Berani, trendi, penuh semangat, muda, imajinatif, unik, mandiri, dan relevan masa kini.",
    dimensions: {
      formality: 4,
      humor: 4,
      enthusiasm: 5,
      directness: 3,
    },
  },
  {
    id: "competence",
    name: "Competence",
    nameId: "Competence (Kompetensi)",
    facetsEn: ["Reliable", "Intelligent", "Successful"],
    facetsId: ["Andal", "Cerdas", "Berhasil & Percaya Diri"],
    subtitleEn:
      "Reliable, hard-working, secure, intelligent, technical, corporate, leader, and confident.",
    subtitleId:
      "Andal, pekerja keras, aman, cerdas, terstruktur, kredibel, dan percaya diri.",
    dimensions: {
      formality: 2,
      humor: 1,
      enthusiasm: 2,
      directness: 1,
    },
  },
  {
    id: "sophistication",
    name: "Sophistication",
    nameId: "Sophistication (Elegan)",
    facetsEn: ["Upper Class", "Charming"],
    facetsId: ["Kelas Atas", "Menawan & Halus"],
    subtitleEn:
      "Upper class, glamorous, good-looking, charming, refined, and smooth.",
    subtitleId:
      "Eksklusif, elegan, berkelas, menawan, rapi, dan berwibawa halus.",
    dimensions: {
      formality: 1,
      humor: 1,
      enthusiasm: 2,
      directness: 1,
    },
  },
  {
    id: "ruggedness",
    name: "Ruggedness",
    nameId: "Ruggedness (Ketangguhan)",
    facetsEn: ["Outdoorsy", "Tough"],
    facetsId: ["Petualang", "Tangguh"],
    subtitleEn:
      "Outdoorsy, bold, tough, resilient, and built for real-world grit.",
    subtitleId:
      "Tangguh, berani, lugas, tahan banting, dan berjiwa petualang.",
    dimensions: {
      formality: 3,
      humor: 2,
      enthusiasm: 3,
      directness: 4,
    },
  },
];

export interface VoiceSliderConfig {
  key: keyof VoiceDimensions;
  leftLabelEn: string;
  rightLabelEn: string;
  leftLabelId: string;
  rightLabelId: string;
}

/**
 * Nielsen Norman Group (NN/g) - The Four Dimensions of Tone of Voice
 */
export const VOICE_SLIDERS: VoiceSliderConfig[] = [
  {
    key: "formality",
    leftLabelEn: "Formal",
    rightLabelEn: "Casual",
    leftLabelId: "Formal",
    rightLabelId: "Kasual",
  },
  {
    key: "humor",
    leftLabelEn: "Serious",
    rightLabelEn: "Funny",
    leftLabelId: "Serius",
    rightLabelId: "Humoris",
  },
  {
    key: "enthusiasm",
    leftLabelEn: "Matter-of-fact",
    rightLabelEn: "Enthusiastic",
    leftLabelId: "Objektif",
    rightLabelId: "Antusias",
  },
  {
    key: "directness",
    leftLabelEn: "Respectful",
    rightLabelEn: "Irreverent",
    leftLabelId: "Santun",
    rightLabelId: "Blak-blakan",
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
  const safeBrand =
    brandName.trim() || (language === "en" ? "Your Brand" : "Brand Anda");
  const f = band(dimensions.formality);
  const h = band(dimensions.humor);
  const e = band(dimensions.enthusiasm);
  const d = band(dimensions.directness);

  if (language === "en") {
    const promoOpener = {
      low: `Introducing the latest release from ${safeBrand}.`,
      mid: `Meet a smoother way to get everyday results with ${safeBrand}.`,
      high: `Still doing things the hard way? ${safeBrand} just made it simpler.`,
    }[f];

    const promoWit = {
      low: "Designed to deliver consistent quality with clear, dependable steps.",
      mid: "No guesswork, no extra clutter: just practical value from day one.",
      high: "Your old routine deserves an early retirement.",
    }[h];

    const promoClose = {
      low:
        d === "high"
          ? "Make the switch today and cut wasted effort in half."
          : "Explore how our team can support your goals.",
      mid:
        d === "high"
          ? "Try it this week and feel the difference right away."
          : "Get started at your own pace whenever you are ready.",
      high:
        d === "high"
          ? `Switch to ${safeBrand} now and reclaim your time!`
          : `Ready for an easier routine? ${safeBrand} is right here with you!`,
    }[e];

    const tipLead = {
      low: "Practical insight:",
      mid: "Small habit worth trying:",
      high: "Simple move for busy days:",
    }[f];

    const tipBody = {
      low: "Review your key priorities in a short daily check-in instead of waiting until the end of the week.",
      mid: "Set up a quick checklist before you wrap up today so tomorrow starts smoothly.",
      high: "Stop relying on memory when things get hectic; let a clear routine handle the heavy lifting.",
    }[d];

    const tipFlavor = {
      low:
        e === "high"
          ? "Small daily habits create remarkable clarity!"
          : "Consistent five-minute reviews prevent small issues from piling up.",
      mid:
        e === "high"
          ? "Five calm minutes today saves a huge headache later this week!"
          : "Five minutes now saves an hour of catch-up on Friday.",
      high:
        e === "high"
          ? "Less chaos, more time for what actually matters!"
          : "Less scrambling at the last minute, more time to actually enjoy your break.",
    }[h];

    const apologyGreeting = {
      low: `Dear Customer, we sincerely apologize for the delay in your ${safeBrand} update.`,
      mid: `Hi there, we are sorry your ${safeBrand} request took longer than expected.`,
      high: `Hey there, quick heads-up: we hit a delay on our side, and that is on us.`,
    }[f];

    const apologyAction = {
      low: "We appreciate your patience while our team carefully restores full speed.",
      mid: "Our team is actively resolving the delay right now.",
      high: "We found the exact bottleneck and are rolling out the fix immediately.",
    }[d];

    const apologyClosing = {
      low:
        h === "high"
          ? "Everything will be back shortly, so no need to refresh forty times."
          : "We will notify you the moment normal service resumes.",
      mid:
        e === "high"
          ? "Thank you so much for sticking with us. We are right on it!"
          : "Thank you for bearing with us; we will send an update shortly.",
      high:
        h === "high"
          ? "Hang tight, we are getting everything back up to full speed right away!"
          : "Thanks for your trust. Everything is safe and back on track shortly!",
    }[e];

    return [
      {
        id: "promo",
        category: "Product promo hook",
        headline: promoOpener,
        body: `${promoWit} ${promoClose}`,
        toneTags: [`Formality ${dimensions.formality}/5`, `Directness ${dimensions.directness}/5`],
      },
      {
        id: "tip",
        category: "Educational tip",
        headline: tipLead,
        body: `${tipBody} ${tipFlavor}`,
        toneTags: [`Humor ${dimensions.humor}/5`, `Enthusiasm ${dimensions.enthusiasm}/5`],
      },
      {
        id: "apology",
        category: "Delay apology",
        headline: apologyGreeting,
        body: `${apologyAction} ${apologyClosing}`,
        toneTags: [`Formality ${dimensions.formality}/5`, `Directness ${dimensions.directness}/5`],
      },
    ];
  }

  // Indonesian copy variations (industry-neutral)
  const idPromoHeadline = {
    low: `Perkenalkan pembaruan terbaru dari ${safeBrand}.`,
    mid: `Cara lebih rapi mendapatkan hasil maksimal bersama ${safeBrand}.`,
    high: `Masih repot dengan cara lama? ${safeBrand} bikin semuanya lebih praktis.`,
  }[f];

  const idPromoMiddle = {
    low: "Dirancang untuk menghadirkan kualitas yang konsisten di setiap langkah.",
    mid: "Tanpa proses berbelit: manfaat langsung terasa sejak hari pertama.",
    high: "Cara lama yang bikin pusing sudah waktunya dikasih pensiun dini.",
  }[h];

  const idPromoClose = {
    low:
      d === "high"
        ? "Beralih sekarang dan pangkas waktu kerja harian hingga separuhnya."
        : "Pelajari bagaimana tim kami dapat mendukung kebutuhan Anda.",
    mid:
      d === "high"
        ? "Coba minggu ini dan langsung rasakan bedanya sejak hari pertama."
        : "Mulai perlahan sesuai ritme Anda kapan pun sudah siap.",
    high:
      d === "high"
        ? `Pakai ${safeBrand} sekarang dan rebut kembali waktu luang Anda!`
        : `Siap menjalani hari yang lebih ringan? ${safeBrand} siap menemani langkah Anda!`,
  }[e];

  const idTipHeadline = {
    low: "Catatan praktis:",
    mid: "Kebiasaan kecil yang berdampak besar:",
    high: "Trik simpel biar hari padat tetap santai:",
  }[f];

  const idTipCore = {
    low: "Lakukan evaluasi singkat setiap hari secara rutin, bukan menunggu menumpuk di akhir pekan.",
    mid: "Siapkan daftar prioritas sederhana sebelum menutup hari agar esok berjalan lebih terarah.",
    high: "Berhenti mengandalkan ingatan saat jadwal padat; biarkan alur kerja yang rapi bekerja untuk Anda.",
  }[d];

  const idTipTail = {
    low:
      e === "high"
        ? "Kebiasaan rapi lima menit setiap hari membawa ketenangan luar biasa!"
        : "Pengecekan rutin lima menit mencegah kendala kecil menumpuk di akhir bulan.",
    mid:
      e === "high"
        ? "Lima menit santai hari ini menyelamatkan akhir pekan Anda dari pusing massal!"
        : "Lima menit hari ini menghemat satu jam kerja tambahan di akhir minggu.",
    high:
      e === "high"
        ? "Nol drama kejar-kejaran, lebih banyak waktu buat santai!"
        : "Lebih sedikit panik di menit terakhir, lebih banyak waktu buat istirahat beneran.",
  }[h];

  const idApologyHeadline = {
    low: `Kepada Pelanggan, kami memohon maaf atas keterlambatan pembaruan layanan ${safeBrand}.`,
    mid: `Halo, mohon maaf proses permintaan Anda di ${safeBrand} memakan waktu lebih lama dari biasanya.`,
    high: `Hai, info cepat: ada sedikit hambatan di sisi kami, dan ini tanggung jawab kami sepenuhnya.`,
  }[f];

  const idApologyMiddle = {
    low: "Kami sangat menghargai kesabaran Anda sementara tim kami memulihkan layanan secara bertahap.",
    mid: "Tim kami sedang menangani antrean ini secara aktif sekarang juga.",
    high: "Akar masalahnya sudah kami temukan dan perbaikan sedang langsung kami jalankan saat ini.",
  }[d];

  const idApologyTail = {
    low:
      h === "high"
        ? "Sebentar lagi kembali lancar, tidak perlu tekan muat ulang berkali-kali ya."
        : "Kami akan segera mengabarkan begitu seluruh layanan kembali berjalan normal.",
    mid:
      e === "high"
        ? "Terima kasih banyak sudah sabar menunggu. Kami sedang membereskannya!"
        : "Terima kasih atas pengertiannya, kami segera beri kabar pembaruan.",
    high:
      h === "high"
        ? "Tunggu sebentar ya, semuanya sedang kami kembalikan ke kecepatan penuh!"
        : "Terima kasih atas kepercayaannya. Semuanya aman dan segera kembali normal!",
  }[e];

  return [
    {
      id: "promo",
      category: "Hook promo produk",
      headline: idPromoHeadline,
      body: `${idPromoMiddle} ${idPromoClose}`,
      toneTags: [
        `Formalitas ${dimensions.formality}/5`,
        `Ketegasan ${dimensions.directness}/5`,
      ],
    },
    {
      id: "tip",
      category: "Tips edukatif",
      headline: idTipHeadline,
      body: `${idTipCore} ${idTipTail}`,
      toneTags: [
        `Humor ${dimensions.humor}/5`,
        `Antusiasme ${dimensions.enthusiasm}/5`,
      ],
    },
    {
      id: "apology",
      category: "Respons keterlambatan",
      headline: idApologyHeadline,
      body: `${idApologyMiddle} ${idApologyTail}`,
      toneTags: [
        `Formalitas ${dimensions.formality}/5`,
        `Ketegasan ${dimensions.directness}/5`,
      ],
    },
  ];
}
