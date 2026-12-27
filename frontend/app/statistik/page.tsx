"use client";

import Image from "next/image";
import DistribusiChart from "./DistribusiChart";
import GaleriMotif from "./GaleriMotif";
import { Great_Vibes, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

// Font sama dengan halaman Klasifikasi: judul bersambung, deskripsi serif, UI mudah dibaca
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: "600" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

// Data 20 motif sesuai folder data-split dan gambar representatif di public/batik-motif.
const BATIK_MOTIFS = [
  { id: "batik-bali", name: "Batik Bali", count: 50 },
  { id: "batik-betawi", name: "Batik Betawi", count: 49 },
  { id: "batik-celup", name: "Batik Celup", count: 50 },
  { id: "batik-cendrawasih", name: "Batik Cendrawasih", count: 49 },
  { id: "batik-ceplok", name: "Batik Ceplok", count: 48 },
  { id: "batik-ciamis", name: "Batik Ciamis", count: 49 },
  { id: "batik-garutan", name: "Batik Garutan", count: 48 },
  { id: "batik-gentongan", name: "Batik Gentongan", count: 50 },
  { id: "batik-kawung", name: "Batik Kawung", count: 38 },
  { id: "batik-keraton", name: "Batik Keraton", count: 50 },
  { id: "batik-lasem", name: "Batik Lasem", count: 50 },
  { id: "batik-megamendung", name: "Batik Megamendung", count: 46 },
  { id: "batik-parang", name: "Batik Parang", count: 47 },
  { id: "batik-pekalongan", name: "Batik Pekalongan", count: 48 },
  { id: "batik-priangan", name: "Batik Priangan", count: 47 },
  { id: "batik-sekar", name: "Batik Sekar", count: 44 },
  { id: "batik-sidoluhur", name: "Batik Sidoluhur", count: 50 },
  { id: "batik-sidomukti", name: "Batik Sidomukti", count: 44 },
  { id: "batik-sogan", name: "Batik Sogan", count: 49 },
  { id: "batik-tambal", name: "Batik Tambal", count: 50 },
].map((motif) => ({
  ...motif,
  img: `/batik-motif/${motif.id}.jpg`,
}));

const KPIS = [
  { label: "Total Dataset", value: "956 Gambar", note: "Dataset Bersih", icon: "/klasifikasi/kpi-total.png" },
  { label: "Jumlah Jenis Batik", value: "20 Motif", note: "Motif Terklasifikasi", icon: "/klasifikasi/kpi-motif.png" },
  { label: "Jenis Data", value: "Citra", note: "Gambar kain (.jpg, .png)", icon: "/klasifikasi/kpi-jenis.png" },
];

const CARD = "bg-white border border-[#E6DFD5] rounded-2xl shadow-sm";

export default function StatistikPage() {
  return (
    <main
        className={`${jakarta.className} relative min-h-screen overflow-x-clip bg-[#FAF7F2] bg-repeat-y bg-top bg-[length:900px_auto] md:bg-[length:100%_auto] pt-12 md:pt-16 text-[#14233C]`}
      // Satu background untuk semua section, berulang sampai bawah
      style={{ backgroundImage: "url('/klasifikasi/bg.jpeg')" }}
    >
      {/* ================= SECTION 1: KPI & CHART DISTRIBUSI ================= */}
      <section className="relative min-h-screen w-full flex flex-col justify-center px-6 py-8 md:px-10 lg:px-16 overflow-hidden">
        <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col gap-5">
          {/* Header: judul di kiri, KPI di kanan */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="shrink-0">
            <Image
              src="/klasifikasi/header.png"
              alt=""
              width={160}
              height={26}
              priority
              className="object-contain mb-1.5"
            />
            <h1 className={`${greatVibes.className} whitespace-nowrap text-[clamp(2rem,9vw,3rem)] xl:text-[3.25rem] leading-[1.15]`}>
              Statistik Dataset Batik
            </h1>
            <p className={`${cormorant.className} mt-1 text-lg text-[#4A5568] leading-snug`}>
              Dataset Batikku berisi 956 citra bersih dari 20 jenis motif batik
            </p>
          </div>

          {/* KPI */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-[27rem] xl:w-[31rem] lg:shrink-0">
            {KPIS.map((kpi) => (
              <div key={kpi.label} className={`${CARD} relative p-3`}>
                <div className="absolute top-2 right-2 w-6 h-6">
                  <Image src={kpi.icon} alt="" fill className="object-contain" />
                </div>
                <p className="text-[11px] font-semibold text-[#4A5568] pr-7">{kpi.label}</p>
                <p className="text-base font-bold mt-1">{kpi.value}</p>
                <p className="text-[10px] text-[#718096] mt-0.5">{kpi.note}</p>
              </div>
            ))}
          </div>

          </div>

          {/* Grafik Distribusi */}
          <DistribusiChart data={BATIK_MOTIFS} />
        </div>
      </section>

      {/* ================= SECTION 2: SAMPEL 20 JENIS MOTIF BATIK ================= */}
      <section className="relative min-h-screen w-full flex flex-col justify-center px-6 py-12 md:px-10 lg:px-16">
        <div className="relative z-20 w-full max-w-6xl mx-auto flex flex-col items-center">
          <div className="mb-1.5 relative w-64 h-10 md:w-80 md:h-12">
            <Image src="/klasifikasi/header2.png" alt="" fill className="object-contain" />
          </div>

          <div className="text-center max-w-2xl mb-8">
            <h2 className={`${greatVibes.className} text-4xl md:text-5xl leading-tight`}>
              Sampel 20 Jenis Motif Batik
            </h2>
            <p className={`${cormorant.className} mt-1 text-lg text-[#4A5568] leading-snug`}>
              Contoh representatif dari 20 motif batik tradisional yang diklasifikasikan dalam dataset
            </p>
          </div>

          <GaleriMotif motifs={BATIK_MOTIFS} />

          <p className="mt-8 text-center text-xs text-[#718096]">
            Menampilkan 20 dari 20 motif batik terdaftar. Sumber: Dataset Batikku
          </p>
        </div>
      </section>
    </main>
  );
}