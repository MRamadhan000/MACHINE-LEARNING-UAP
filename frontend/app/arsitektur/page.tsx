"use client";

import { MotionConfig, motion } from "motion/react";
import {
  Great_Vibes,
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
} from "next/font/google";
import {
  FaRotateRight,
  FaArrowsLeftRight,
  FaMagnifyingGlassPlus,
  FaSliders,
  FaUpRightAndDownLeftFromCenter,
  FaDroplet,
} from "react-icons/fa6";

const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
});
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

const AUGMENTATIONS = [
  {
    label: "Rotasi Acak",
    icon: <FaRotateRight className="w-4 h-4" aria-hidden="true" />,
  },
  {
    label: "Flip Horizontal",
    icon: <FaArrowsLeftRight className="w-4 h-4" aria-hidden="true" />,
  },
  {
    label: "Zoom & Crop",
    icon: <FaMagnifyingGlassPlus className="w-4 h-4" aria-hidden="true" />,
  },
  {
    label: "Color Jitter",
    icon: <FaSliders className="w-4 h-4" aria-hidden="true" />,
  },
];

const SAMPLE_SAMPLES = [
  {
    id: "ori",
    tag: "Original",
    title: "Citra Asli",
    param: "Baseline (0°)",
    src: "/hero-right.png",
    imageClass: "object-contain scale-100",
  },
  {
    id: "rotasi",
    tag: "Aug 1",
    title: "Rotasi Acak",
    param: "±18° rotate",
    src: "/hero-right.png",
    imageClass: "object-contain rotate-[18deg] scale-105",
  },
  {
    id: "flip",
    tag: "Aug 2",
    title: "Flip Horizontal",
    param: "scaleX(-1)",
    src: "/hero-right.png",
    imageClass: "object-contain -scale-x-100",
  },
  {
    id: "zoom",
    tag: "Aug 3",
    title: "Zoom & Crop",
    param: "1.35× center crop",
    src: "/hero-right.png",
    imageClass: "object-contain scale-[1.35]",
  },
  {
    id: "jitter",
    tag: "Aug 4",
    title: "Color Jitter",
    param: "contrast & hue shift",
    src: "/hero-right.png",
    imageClass: "object-contain contrast-125 saturate-150 hue-rotate-[18deg]",
  },
];

const TRAIN_BREAKDOWN = [
  {
    id: "ori",
    label: "Ori",
    detail: "Citra asli",
    share: "25%",
    count: 100,
    color: "bg-[#8B4D20]",
    text: "text-white",
  },
  {
    id: "aug1",
    label: "Aug 1",
    detail: "Rotasi Acak",
    share: "25%",
    count: 100,
    color: "bg-[#A8642D]",
    text: "text-white",
  },
  {
    id: "aug2",
    label: "Aug 2",
    detail: "Flip Horizontal",
    share: "25%",
    count: 100,
    color: "bg-[#C7853C]",
    text: "text-[#14233C]",
  },
  {
    id: "aug3",
    label: "Aug 3",
    detail: "Zoom & Crop",
    share: "25%",
    count: 100,
    color: "bg-[#E2B54B]",
    text: "text-[#14233C]",
  },
];

// Tiap baris: [parameter, S1, S2, S3]; satu nilai = berlaku untuk ketiganya
const buildConfigs = (layer: string, fineTuneLr: string): string[][] => [
  ["Jumlah kelas", "18"],
  ["Loss function", "Categorical Crossentropy"],
  ["Backbone", "Beku", "Beku", `Buka ${layer}`],
  ["Optimizer", "AdamW", "AdamW", "AdamW"],
  ["Weight decay", "1e-4", "1e-4", "1e-4"],
  ["LR head", "1e-3", "8e-4", "1e-3"],
  ["LR fine-tune", "–", "–", fineTuneLr],
  ["Epoch maks.", "8", "10", "6 + 10"],
  ["Batch size", "32", "32", "32"],
  ["Dropout", "0,30", "0,45", "0,35"],
  ["Label smoothing", "0", "0,05", "0,05"],
  ["Class weight", "Tidak", "Ya, jika rasio > 1,3", "Ya, jika rasio > 1,3"],
  ["Early stopping (patience)", "3", "3", "3, lalu 4"],
  ["LR scheduler", "–", "–", "ReduceLR (tahap 2)"],
];

const MODEL_CONFIGS = [
  { name: "MobileNetV2", configs: buildConfigs("block_14_", "3e-5") },
  { name: "ResNet50", configs: buildConfigs("conv5_", "5e-5") },
];

const SCENARIOS = [
  {
    code: "S1",
    title: "Feature Extraction",
    story:
      "Titik awal (baseline). Seluruh backbone dibekukan dan hanya classifier head yang dilatih, untuk melihat kemampuan fitur ImageNet mengenali motif batik.",
    facts: [
      ["Learning rate", "1e-3"],
      ["Epoch maksimal", "8"],
      ["Dropout", "0,30"],
      ["Label smoothing", "0"],
      ["Class weight", "Tidak"],
    ],
  },
  {
    code: "S2",
    title: "Regularisasi + Class Weight",
    story:
      "Backbone tetap dibekukan. Dropout dan label smoothing dinaikkan untuk menekan overfitting, dan class weight memberi bobot lebih pada kelas yang datanya sedikit.",
    facts: [
      ["Learning rate", "8e-4"],
      ["Epoch maksimal", "10"],
      ["Dropout", "0,45"],
      ["Label smoothing", "0,05"],
      ["Class weight", "Ya*"],
    ],
  },
  {
    code: "S3",
    title: "Partial Unfreeze (Fine-Tuning)",
    story:
      "Head dilatih dulu, lalu sebagian layer atas dibuka (conv5_ pada ResNet50, block_14_ pada MobileNetV2) dengan learning rate kecil. Batch Normalization tetap beku.",
    facts: [
      ["Learning rate", "1e-3, lalu 5e-5 / 3e-5"],
      ["Epoch maksimal", "6 + 10"],
      ["Dropout", "0,35"],
      ["Label smoothing", "0,05"],
      ["Class weight", "Ya*"],
    ],
  },
];

const MODEL_CARDS = [
  {
    name: "MobileNetV2",
    accuracy: "92.4%",
    subtitle: "Ringan & Cepat (Untuk Mobile/Web)",
    chartSrc: "/badge.png",
  },
  {
    name: "ResNet50",
    accuracy: "94.8%",
    subtitle: "Deep Residual (Akurasi Tinggi)",
    chartSrc: "/badge.png",
  },
];

function CardCornerOrnament({ src = "/border.png" }: { src?: string }) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className="pointer-events-none select-none absolute top-2.5 right-2.5 w-11 h-11 object-contain opacity-85"
    />
  );
}

// Komponen flowchart
function DatasetCard() {
  return (
    <section className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl border-2 border-[#D4A62A] bg-white/95 px-6 py-10 md:px-12 text-center shadow-md">
      {[
        "top-3 right-3",
        "top-3 left-3 -scale-x-100",
        "bottom-3 right-3 -scale-y-100",
        "bottom-3 left-3 rotate-180",
      ].map((position) => (
        <img
          key={position}
          src="/border.png"
          alt=""
          aria-hidden="true"
          className={`pointer-events-none select-none absolute w-12 h-12 md:w-16 md:h-16 object-contain ${position}`}
        />
      ))}
      <img
        src="/ornamen.png"
        alt=""
        aria-hidden="true"
        className="mx-auto h-8 w-auto object-contain"
      />
      <h2
        className={`${greatVibes.className} mt-3 text-4xl md:text-5xl leading-[1.2] text-[#14233C]`}
      >
        Mulai: Dataset Batik
      </h2>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          { value: "500", label: "citra batik" },
          { value: "18", label: "kelas motif" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#D4A62A]/60 bg-[#FCFBF9] p-4 space-y-2"
          >
            <p className={`${greatVibes.className} text-3xl`}>{item.value}</p>
            <p className="rounded-full bg-[#ECC246]/25 px-3 py-1 text-[11px] font-semibold">
              {item.label}
            </p>
          </div>
        ))}
      </div>
      <img
        src="/ornamen.png"
        alt=""
        aria-hidden="true"
        className="mx-auto mt-5 h-6 w-auto object-contain -scale-y-100"
      />
    </section>
  );
}

function Arrow() {
  return <div className="border-x-[6px] border-t-8 border-x-transparent border-t-[#8B4D20]" />;
}

function Connector({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center py-1">
      <div className="h-3 w-0.5 bg-[#8B4D20]" />
      {label && (
        <span className="rounded-full border border-[#8B4D20]/50 bg-white px-3 py-0.5 text-[11px] font-medium text-[#8B4D20]">
          {label}
        </span>
      )}
      <div className="h-3 w-0.5 bg-[#8B4D20]" />
      <Arrow />
    </div>
  );
}

function Fork({ n, show }: { n: number; show: string }) {
  const edge = `${50 / n}%`;
  return (
    <div aria-hidden="true" className={show}>
      <div className="mx-auto h-3 w-0.5 bg-[#8B4D20]" />
      <div className="h-0.5 bg-[#8B4D20]" style={{ marginLeft: edge, marginRight: edge }} />
      <div className="flex">
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="flex flex-1 flex-col items-center">
            <div className="h-3 w-0.5 bg-[#8B4D20]" />
            <Arrow />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ArsitekturPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`${jakarta.className} relative min-h-screen overflow-x-clip bg-[#FAF7F2] bg-repeat-y bg-top bg-[length:900px_auto] md:bg-[length:100%_auto] pt-12 md:pt-16 text-[#14233C]`}
        style={{ backgroundImage: "url('/klasifikasi/bg.jpeg')" }}
      >
        {/* Overlay krem tipis agar konsisten & menjaga keterbacaan kartu */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0"
        />

        {/* Konten Utama (tanpa navbar) */}
        <main className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 pt-10 pb-16">
          {/* Header Halaman */}
          <section className="space-y-2 mb-6">
            <img
              src="/ornamen.png"
              alt="Ornamen Header Batikku"
              className="h-7 md:h-8 w-auto object-contain"
            />
            <h1
              className={`${greatVibes.className} text-5xl md:text-6xl text-[#14233C] leading-[1.15]`}
            >
              Arsitektur &amp; Pipeline Model
            </h1>
            <p
              className={`${cormorant.className} text-lg md:text-xl font-medium text-[#4A5568]`}
            >
              Detail pra-pemrosesan citra, augmentasi, pembagian dataset,
              konfigurasi, dan evaluasi arsitektur CNN
            </p>
          </section>

          <DatasetCard />
          <Connector />
          {/* 1. Pembagian Dataset */}
          <section className="relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-sm border border-[#E6DFD5] shadow-sm p-5 md:p-6">
            <CardCornerOrnament />
            <h2 className="text-base md:text-[17px] font-bold text-[#14233C] pr-10 mb-4">
              1. Pembagian Dataset
            </h2>

            {/* Bar Utama: 80% / 10% / 10% */}
            <div className="w-full h-9 rounded-lg overflow-hidden flex border border-[#D8CFC3]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "80%" }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="h-full bg-[#8B4D20] text-white text-xs md:text-sm font-semibold flex items-center justify-center px-2 whitespace-nowrap"
              >
                Latih / Train: 400 (80%)
              </motion.div>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "10%" }}
                transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
                className="h-full bg-[#D4A62A] text-[#14233C] text-[11px] font-semibold flex items-center justify-center px-1 whitespace-nowrap"
              >
                Val: 50 (10%)
              </motion.div>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "10%" }}
                transition={{ duration: 0.7, delay: 0.25, ease: "easeOut" }}
                className="h-full bg-[#14233C] text-white text-[11px] font-semibold flex items-center justify-center px-1 whitespace-nowrap"
              >
                Test: 50 (10%)
              </motion.div>
            </div>

            {/* Konektor Panah dari segmen Latih / Train (80%) ke rincian di bawah */}
            <div className="flex items-stretch my-1.5" aria-hidden="true">
              <div className="w-[80%] flex flex-col items-center">
                <div className="w-[96%] h-2.5 border-x-2 border-b-2 border-[#8B4D20]/45 rounded-b-lg" />
                <div className="flex flex-col items-center -mt-[1px]">
                  <div className="w-0.5 h-3 bg-[#8B4D20]" />
                  <svg
                    viewBox="0 0 12 8"
                    className="w-3 h-2 text-[#8B4D20] -mt-0.5"
                    fill="currentColor"
                  >
                    <path d="M6 8L0 0h12L6 8z" />
                  </svg>
                </div>
              </div>
              <div className="w-[20%]" />
            </div>

            {/* Rincian Komposisi Data Latih / Train (400 citra) */}
            <div className="rounded-xl border border-[#EAE2D6] bg-[#FCFBF9] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs md:text-sm font-semibold text-[#14233C]">
                  Komposisi Data Latih / Train (400 Citra)
                </p>
                <span className="text-[11px] font-medium text-[#4A5568]">
                  4 × 25% (100 citra / bagian)
                </span>
              </div>

              <div className="w-full h-7 rounded-md overflow-hidden flex border border-[#D8CFC3]">
                {TRAIN_BREAKDOWN.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ width: 0 }}
                    animate={{ width: item.share }}
                    transition={{
                      duration: 0.6,
                      delay: 0.1 * idx,
                      ease: "easeOut",
                    }}
                    className={`h-full ${item.color} ${item.text} text-[11px] font-semibold flex items-center justify-center px-1 whitespace-nowrap`}
                  >
                    {item.label} {item.share}
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                {TRAIN_BREAKDOWN.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg bg-white border border-[#EAE2D6] px-2.5 py-1.5"
                  >
                    <span className="font-medium text-[#14233C] truncate">
                      {item.label} · {item.detail}
                    </span>
                    <span className="font-semibold text-[#8B4D20] ml-2 shrink-0">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <Connector label="hanya data latih" />
          {/* 2. Teknik Augmentasi */}
          <section className="relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-sm border border-[#E6DFD5] shadow-sm p-5 md:p-6">
            <CardCornerOrnament />
            <h2 className="text-base md:text-[17px] font-bold text-[#14233C] pr-10 mb-4">
              2. Teknik Augmentasi (4 Teknik)
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {AUGMENTATIONS.map((aug) => (
                <div
                  key={aug.label}
                  className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-[#E6DFD5] bg-[#FCFBF9] text-xs md:text-sm font-medium text-[#14233C] hover:border-[#8B4D20]/60 transition-colors"
                >
                  <span className="text-[#8B4D20] shrink-0">{aug.icon}</span>
                  <span className="truncate">{aug.label}</span>
                </div>
              ))}
            </div>
          </section>
          <Connector />
          {/* 3. Contoh Data Original & Augmentasi */}
          <section className="relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-sm border border-[#E6DFD5] shadow-sm p-5 md:p-6 space-y-4">
            <CardCornerOrnament />
            <div className="flex flex-wrap items-end justify-between gap-2 pr-10">
              <div>
                <h2 className="text-base md:text-[17px] font-bold text-[#14233C]">
                  3. Contoh Data Original &amp; Augmentasi
                </h2>
                <p
                  className={`${cormorant.className} text-base md:text-lg font-medium text-[#4A5568]`}
                >
                  Ilustrasi perbandingan citra asli dengan variasi transformasi
                  sebelum masuk ke CNN
                </p>
              </div>
              <span className="text-[11px] font-medium text-[#8B4D20] bg-[#FAF7F2] border border-[#E6DFD5] px-2.5 py-1 rounded-full">
                Pratinjau Transformasi
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {SAMPLE_SAMPLES.map((sample) => (
                <article
                  key={sample.id}
                  className="rounded-xl border border-[#EAE2D6] bg-[#FCFBF9] p-2.5 flex flex-col gap-2"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#FAF7F2] border border-[#E6DFD5]">
                    <img
                      src={sample.src}
                      alt={`Contoh ${sample.title}`}
                      className={`w-full h-full transition-transform duration-300 ${sample.imageClass}`}
                    />
                    <span
                      className={`absolute top-1.5 left-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        sample.id === "ori"
                          ? "bg-[#8B4D20] text-white"
                          : "bg-white/95 text-[#14233C] border border-[#E6DFD5]"
                      }`}
                    >
                      {sample.tag}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#14233C] truncate">
                      {sample.title}
                    </p>
                    <p className="text-[11px] text-[#5A6577] truncate">
                      {sample.param}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <Connector />
          {/* 4. Pra-pemrosesan Citra */}
          <section className="relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-sm border border-[#E6DFD5] shadow-sm p-5 md:p-6">
            <CardCornerOrnament />
            <h2 className="text-base md:text-[17px] font-bold text-[#14233C] pr-10 mb-4">
              4. Pra-pemrosesan Citra
            </h2>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="flex-1 flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-[#E6DFD5] bg-[#FCFBF9]">
                <div className="w-9 h-9 rounded-lg border border-dashed border-[#8B4D20] bg-white flex items-center justify-center text-[#8B4D20] shrink-0">
                  <FaUpRightAndDownLeftFromCenter
                    className="w-4 h-4"
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#14233C] leading-snug">
                    Resize
                  </p>
                  <p className="text-[11px] text-[#5A6577] leading-tight mt-0.5">
                    255 × 255 px
                  </p>
                </div>
              </div>

              <span
                className="text-[#8B4D20] font-semibold text-sm text-center shrink-0"
                aria-hidden="true"
              >
                →
              </span>

              <div className="flex-1 flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-[#E6DFD5] bg-[#FCFBF9]">
                <div className="w-9 h-9 rounded-lg border border-dashed border-[#8B4D20] bg-white flex items-center justify-center text-[#8B4D20] shrink-0">
                  <FaDroplet className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#14233C] leading-snug">
                    Normalisasi RGB
                  </p>
                  <p className="text-[11px] text-[#5A6577] leading-tight mt-0.5">
                    Scaling 0–1
                  </p>
                </div>
              </div>
            </div>
          </section>
          <Connector />
          {/* 5. Skenario Eksperimen */}
          <section className="relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-sm border border-[#E6DFD5] shadow-sm p-5 md:p-6 space-y-4">
            <CardCornerOrnament />
            <div className="pr-10">
              <h2 className="text-base md:text-[17px] font-bold text-[#14233C]">
                5. Skenario Eksperimen
              </h2>
              <p
                className={`${cormorant.className} text-base md:text-lg font-medium text-[#4A5568]`}
              >
                Tiga skenario diuji pada ResNet50 dan MobileNetV2, total enam
                eksperimen
              </p>
            </div>

            <Fork n={3} show="hidden md:block" />
            <div className="!mt-0 grid grid-cols-1 md:grid-cols-3 gap-3">
              {SCENARIOS.map((sc) => (
                <article
                  key={sc.code}
                  className="rounded-xl border border-[#EAE2D6] bg-[#FCFBF9] p-4 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#8B4D20] text-white">
                      {sc.code}
                    </span>
                    <h3 className="text-sm font-bold text-[#14233C]">
                      {sc.title}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-[#4A5568]">
                    {sc.story}
                  </p>
                  <dl className="divide-y divide-[#EAE2D6] text-[11px]">
                    {sc.facts.map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-2 py-1.5">
                        <dt className="text-[#5A6577]">{label}</dt>
                        <dd className="font-semibold text-right text-[#14233C]">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>

            <p className="text-[11px] leading-relaxed text-[#5A6577]">
              Semua skenario memakai AdamW dan early stopping. *Class weight
              aktif hanya jika rasio kelas terbanyak dan tersedikit lebih dari
              1,3. Model terbaik tiap arsitektur dipilih dari Macro F1, lalu
              akurasi, pada data uji.
            </p>
          </section>
          <Connector />
          {/* 6. Konfigurasi Model & Training */}
          <section className="relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-sm border border-[#E6DFD5] shadow-sm p-5 md:p-6 space-y-4">
            <CardCornerOrnament />
            <div className="flex flex-wrap items-end justify-between gap-2 pr-10">
              <div>
                <h2 className="text-base md:text-[17px] font-bold text-[#14233C]">
                  6. Konfigurasi Model &amp; Training
                </h2>
                <p
                  className={`${cormorant.className} text-base md:text-lg font-medium text-[#4A5568]`}
                >
                  Hyperparameter utama yang digunakan pada transfer learning
                  MobileNetV2 &amp; ResNet50
                </p>
              </div>
              <span className="text-[11px] font-medium text-[#14233C] bg-[#ECC246]/25 border border-[#D4A62A]/60 px-2.5 py-1 rounded-full">
                Transfer Learning
              </span>
            </div>

            <Fork n={2} show="hidden lg:block" />
            <div className="!mt-0 grid grid-cols-1 lg:grid-cols-2 gap-5">
              {MODEL_CONFIGS.map((model) => (
                <div key={model.name} className="min-w-0 space-y-2">
                  <h3
                    className={`${greatVibes.className} text-3xl text-center text-[#14233C]`}
                  >
                    {model.name}
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-[#EAE2D6] bg-[#FCFBF9]">
                    <table className="w-full text-xs text-[#14233C]">
                      <thead className="bg-[#8B4D20] text-white">
                        <tr>
                          <th className="px-3 py-2 text-left font-semibold">Parameter</th>
                          <th className="px-2 py-2 font-semibold">S1</th>
                          <th className="px-2 py-2 font-semibold">S2</th>
                          <th className="px-2 py-2 font-semibold">S3</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EAE2D6]">
                        {model.configs.map(([label, ...values]) => (
                          <tr key={label}>
                            <th className="px-3 py-2 text-left font-medium text-[#5A6577]">
                              {label}
                            </th>
                            {values.map((value, i) => (
                              <td
                                key={i}
                                colSpan={values.length === 1 ? 3 : 1}
                                className="px-2 py-2 text-center font-semibold"
                              >
                                {value}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <Connector />
          <Fork n={2} show="hidden md:block" />
          {/* Evaluasi Model */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {MODEL_CARDS.map((model) => (
              <section
                key={model.name}
                className="relative overflow-hidden rounded-2xl bg-white/95 backdrop-blur-sm border border-[#E6DFD5] shadow-sm p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <CardCornerOrnament />

                <div className="space-y-2.5 pr-10 sm:pr-4">
                  <h2
                    className={`${greatVibes.className} text-4xl text-[#14233C] leading-none`}
                  >
                    {model.name}
                  </h2>
                  <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#ECC246]/25 border border-[#D4A62A]/60 text-[#14233C] text-xs md:text-sm font-bold">
                    Akurasi: {model.accuracy}
                  </div>
                  <p className="text-xs md:text-sm text-[#4A5568]">
                    {model.subtitle}
                  </p>
                </div>

                <div className="shrink-0 w-full sm:w-48 rounded-xl border border-[#EAE2D6] bg-[#FCFBF9] p-2.5">
                  <p className="text-[11px] font-semibold text-[#14233C] mb-1.5">
                    Grafik Training &amp; Validasi
                  </p>
                  <img
                    src={model.chartSrc}
                    alt={`Grafik training ${model.name}`}
                    className="w-full h-24 object-contain rounded-lg bg-white border border-[#F0EAE1]"
                  />
                </div>
              </section>
            ))}
          </div>
          <Connector />
          <section className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl border-2 border-[#D4A62A] bg-white/95 px-6 py-10 md:px-12 text-center shadow-md">
            {[
              "top-3 right-3",
              "top-3 left-3 -scale-x-100",
              "bottom-3 right-3 -scale-y-100",
              "bottom-3 left-3 rotate-180",
            ].map((position) => (
              <img
                key={position}
                src="/border.png"
                alt=""
                aria-hidden="true"
                className={`pointer-events-none select-none absolute w-12 h-12 md:w-16 md:h-16 object-contain ${position}`}
              />
            ))}
            <img
              src="/ornamen.png"
              alt=""
              aria-hidden="true"
              className="mx-auto h-8 w-auto object-contain"
            />
            <h2
              className={`${greatVibes.className} mt-3 text-4xl md:text-5xl leading-[1.2] text-[#14233C]`}
            >
              2 Model Terbaik Disimpan
            </h2>
            <Fork n={2} show="hidden sm:block mt-3" />
            <div className="mt-4 sm:mt-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { name: "MobileNetV2", file: "mobilenet_v2_best.keras" },
                { name: "ResNet50", file: "resnet50_best.keras" },
              ].map((model) => (
                <div
                  key={model.name}
                  className="rounded-2xl border border-[#D4A62A]/60 bg-[#FCFBF9] p-4 space-y-2"
                >
                  <h3 className={`${greatVibes.className} text-3xl`}>{model.name}</h3>
                  <p className="rounded-full bg-[#ECC246]/25 px-3 py-1 text-[11px] font-semibold break-all">
                    {model.file}
                  </p>
                </div>
              ))}
            </div>

            <img
              src="/ornamen.png"
              alt=""
              aria-hidden="true"
              className="mx-auto mt-5 h-6 w-auto object-contain -scale-y-100"
            />
          </section>
        </main>
      </div>
    </MotionConfig>
  );
}