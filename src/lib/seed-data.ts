import { WorkspaceState } from "@/types/brandrail";

export const DEMO_BRAND_ID = "brand-nusakasir-01";

export const INITIAL_WORKSPACE_STATE: WorkspaceState = {
  plan: "free",
  generationsUsed: 3,
  generationsLimit: 10,
  activeBrandId: DEMO_BRAND_ID,
  brands: [
    {
      id: DEMO_BRAND_ID,
      name: "NusaKasir",
      description:
        "Aplikasi kasir digital (POS), pencatatan stok bahan baku real-time, dan laporan laba-rugi harian otomatis untuk pemilik kedai kopi, resto, dan UMKM kuliner di Indonesia.",
      targetAudience:
        "Pemilik kedai kopi mandiri, pelaku UMKM F&B usia 24-42 tahun yang ingin operasional rapi tanpa ribet Excel.",
      userPersona: {
        personaName: "Raka, Pemilik Kedai Kopi Mandiri",
        roleOrSegment: "Owner & Pengelola Operasional UMKM F&B",
        ageRange: "24-42 tahun",
        location: "Kota besar & kota penyangga Indonesia",
        goals: [
          "Menyelesaikan rekap omzet harian dalam 5 menit setelah tutup toko",
          "Memantau stok bahan baku secara akurat tanpa selisih shift",
          "Punya laporan keuangan rapi untuk rencana buka cabang kedua",
        ],
        painPoints: [
          "Sering lembur menghitung struk tunai dan QRIS manual di Excel",
          "Khawatir transaksi terhenti saat Wi-Fi kedai mendadak mati",
          "Staf kasir baru butuh waktu lama untuk paham aplikasi yang rumit",
        ],
        preferredChannels: ["Instagram", "WhatsApp", "TikTok"],
        decisionTriggers:
          "Biaya bulanan transparan, bisa dicoba cepat oleh staf, dan ada pendampingan saat awal pakai.",
      },
      primaryLanguage: "id",
      archetypeId: "sincerity",
      voiceDimensions: {
        formality: 4,
        humor: 3,
        enthusiasm: 4,
        directness: 3,
      },
      voicePillars: [
        {
          id: "pillar-1",
          title: "Praktis & Membumi",
          description:
            "Bicara dengan bahasa keseharian pemilik toko: ringkas, bebas istilah teknis korporat yang kaku.",
          onBrandExample:
            "Rekan Mitra, rekap omzet harian sekarang kelar dalam 5 menit sebelum tutup rolling door.",
          offBrandExample:
            "Para user dapat mengoptimalisasi efisiensi rekonsiliasi finansial end-to-end melalui dashboard analitik kami.",
        },
        {
          id: "pillar-2",
          title: "Hangat Seperti Partner Bisnis",
          description:
            "Mendampingi tanpa menggurui; rayakan kemenangan kecil saat operasional harian berjalan lancar.",
          onBrandExample:
            "Jam makan siang lagi padat-padatnya? Tenang, struk dapur tetap tercetak rapi tanpa antre panjang.",
          offBrandExample:
            "Sistem kami menjamin 100% antrean restoran Anda akan langsung hilang seketika.",
        },
        {
          id: "pillar-3",
          title: "Jujur & Transparan",
          description:
            "Jelaskan nilai produk secara apa adanya tanpa klaim bombastis atau janji kosong.",
          onBrandExample:
            "Biaya layanan transparan per bulan, tanpa potongan tersembunyi di setiap transaksi QRIS.",
          offBrandExample:
            "Aplikasi kasir termurah dan gratis selamanya paling bagus nomor satu di Indonesia!",
        },
      ],
      createdAt: "2026-11-20T08:00:00.000Z",
      updatedAt: "2026-12-01T10:30:00.000Z",
    },
  ],
  glossaryTerms: [
    {
      id: "gloss-1",
      brandId: DEMO_BRAND_ID,
      preferredTerm: "Rekan Mitra",
      avoidedTerm: "User",
      contextNote:
        "Selalu sebut pemilik usaha dengan 'Rekan Mitra' agar terasa setara dan personal, bukan sekadar pengguna sistem.",
      createdAt: "2026-11-20T08:05:00.000Z",
    },
    {
      id: "gloss-2",
      brandId: DEMO_BRAND_ID,
      preferredTerm: "Biaya Layanan Transparan",
      avoidedTerm: "Gratis Selamanya",
      contextNote:
        "Hindari klaim 'gratis selamanya' karena memicu ekspektasi keliru soal paket fitur berbayar.",
      createdAt: "2026-11-20T08:06:00.000Z",
    },
    {
      id: "gloss-3",
      brandId: DEMO_BRAND_ID,
      preferredTerm: "Laporan Keuangan Harian",
      avoidedTerm: "Pembukuan Ribet",
      contextNote:
        "Fokus pada hasil akhir yang rapi ('Laporan Keuangan Harian'), bukan memperkuat stigma negatif.",
      createdAt: "2026-11-20T08:07:00.000Z",
    },
    {
      id: "gloss-4",
      brandId: DEMO_BRAND_ID,
      preferredTerm: "Tim Pendamping",
      avoidedTerm: "CS",
      contextNote:
        "Gunakan 'Tim Pendamping' agar kesan support terasa proaktif membantu bisnis tumbuh.",
      createdAt: "2026-11-20T08:08:00.000Z",
    },
  ],
  keyMessages: [
    {
      id: "msg-1",
      brandId: DEMO_BRAND_ID,
      title: "Tutup Buku 5 Menit",
      detail:
        "Seluruh penjualan tunai, QRIS, dan kartu otomatis terhitung begitu shift kasir ditutup.",
      createdAt: "2026-11-20T08:10:00.000Z",
    },
    {
      id: "msg-2",
      brandId: DEMO_BRAND_ID,
      title: "Mode Offline Anti Panik",
      detail:
        "Wi-Fi kedai mendadak putus? Transaksi tetap jalan lancar dan otomatis sinkron saat sinyal kembali.",
      createdAt: "2026-11-20T08:11:00.000Z",
    },
    {
      id: "msg-3",
      brandId: DEMO_BRAND_ID,
      title: "Stok Bahan Terpantau Real-Time",
      detail:
        "Setiap cup terjual langsung memotong takaran biji kopi dan susu di gudang secara otomatis.",
      createdAt: "2026-11-20T08:12:00.000Z",
    },
  ],
  forbiddenWords: [
    {
      id: "forb-1",
      brandId: DEMO_BRAND_ID,
      term: "dijamin 100%",
      reason: "Klaim absolut dilarang oleh panduan komunikasi brand dan berisiko overpromise.",
      createdAt: "2026-11-20T08:15:00.000Z",
    },
    {
      id: "forb-2",
      brandId: DEMO_BRAND_ID,
      term: "termurah",
      reason: "Brand memposisikan diri pada nilai & keandalan, bukan perang harga murahan.",
      createdAt: "2026-11-20T08:16:00.000Z",
    },
    {
      id: "forb-3",
      brandId: DEMO_BRAND_ID,
      term: "paling bagus",
      reason: "Superlatif tanpa data terverifikasi tidak sesuai nada suara brand yang jujur.",
      createdAt: "2026-11-20T08:17:00.000Z",
    },
    {
      id: "forb-4",
      brandId: DEMO_BRAND_ID,
      term: "KasirKu Pro",
      reason: "Nama kompetitor langsung; dilarang disebut dalam materi promosi.",
      createdAt: "2026-11-20T08:18:00.000Z",
    },
    {
      id: "forb-5",
      brandId: DEMO_BRAND_ID,
      term: "auto cuan",
      reason: "Terlalu bombastis dan terkesan seperti skema cepat kaya.",
      createdAt: "2026-11-20T08:19:00.000Z",
    },
  ],
  generatedHistory: [],
};
