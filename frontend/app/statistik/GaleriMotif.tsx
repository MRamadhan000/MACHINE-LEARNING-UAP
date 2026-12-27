"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Great_Vibes } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

// Font bersambung, sama dengan judul di halaman Batikku
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400" });

// Gambar ornamen sudut di folder public (ganti kalau pakai file lain)
const ORNAMEN_SUDUT = "/border.png";

type Motif = { id: string; name: string; count: number; img: string };

const DESKRIPSI: Record<string, string> = {
  "batik-bali": "Motif batik Bali yang menampilkan ornamen khas daerah kepulauan dengan gaya dekoratif yang beragam.",
  "batik-betawi": "Motif batik Betawi memadukan ciri budaya Betawi dengan ornamen geometris dan corak tradisional.",
  "batik-celup": "Batik celup memiliki pola yang terbentuk melalui proses pewarnaan ikat atau celup.",
  "batik-cendrawasih": "Motif Cendrawasih terinspirasi keindahan burung yang melambangkan kemuliaan dan keanggunan.",
  "batik-ceplok": "Pola geometris berulang menyerupai bunga atau roset, mencerminkan keteraturan.",
  "batik-ciamis": "Batik Ciamis berasal dari Ciamis, Jawa Barat, dengan corak khas Priangan yang berwarna natural.",
  "batik-garutan": "Batik khas Garut dengan corak hijau, cokelat, atau biru yang diambil dari alam sekitar.",
  "batik-gentongan": "Motif Gentongan berasal dari Madura dan dikenal melalui proses pewarnaan tradisional dalam gentong.",
  "batik-kawung": "Empat bentuk lonjong yang tersusun simetris, terinspirasi buah aren. Melambangkan kesucian dan pengendalian diri.",
  "batik-keraton": "Motif Keraton memiliki corak klasik Jawa yang sarat makna tradisi dan ketertiban.",
  "batik-lasem": "Batik pesisir dari Rembang, dikenal dengan warna merah dan pengaruh budaya Tionghoa.",
  "batik-megamendung": "Awan berlapis khas Cirebon. Melambangkan kesejukan, kesabaran, dan ketenangan.",
  "batik-parang": "Pola diagonal menyerupai huruf S yang sambung-menyambung. Melambangkan kesinambungan dan semangat yang tidak putus.",
  "batik-pekalongan": "Batik pesisir Pekalongan dengan flora, fauna, dan warna yang dinamis serta beragam.",
  "batik-priangan": "Batik dari tanah Priangan dengan corak flora, fauna, dan ornamen khas Jawa Barat.",
  "batik-sekar": "Motif Sekar menggunakan unsur bunga dan tumbuhan sebagai simbol keindahan serta harapan hidup.",
  "batik-sidoluhur": "Motif Sidoluhur bermakna harapan agar pemakainya memperoleh kedudukan dan kehidupan yang mulia.",
  "batik-sidomukti": "Motif yang lazim dipakai pengantin Jawa, berisi harapan hidup mulia dan sejahtera.",
  "batik-sogan": "Batik klasik berwarna sogan dengan nuansa cokelat atau keemasan yang khas Jawa.",
  "batik-tambal": "Susunan bidang seperti kain tambalan, bermakna harapan untuk memperbaiki diri.",
};

const SPRING = { type: "spring", stiffness: 260, damping: 30 } as const;

function Detail({ motif, onClose }: { motif: Motif; onClose: () => void }) {
  return (
    <motion.div
      key={motif.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#FAF7F2]">
        <Image src={motif.img} alt={`Preview motif ${motif.name}`} fill sizes="360px" className="object-cover" />
      </div>
      <div className="flex items-start justify-between gap-3 mt-4">
        <h3 className={`${greatVibes.className} text-4xl leading-tight text-[#14233C]`}>{motif.name}</h3>
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1 rounded-full border border-[#D8CFC3] text-xs font-semibold hover:bg-[#FAF7F2]"
        >
          Tutup
        </button>
      </div>
      <p className="text-xs font-semibold text-[#8B4D20] mt-1">{motif.count} gambar dalam dataset</p>
      <p className="text-sm text-[#4A5568] leading-relaxed mt-3">{DESKRIPSI[motif.id]}</p>
    </motion.div>
  );
}

export default function GaleriMotif({ motifs }: { motifs: Motif[] }) {
  const [pilihId, setPilihId] = useState<string | null>(null);
  const pilih = motifs.find((m) => m.id === pilihId);
  const tutup = () => setPilihId(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPilihId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex items-start w-full">
        {/* Grid kartu: menyempit tanpa FLIP U-turn saat panel terbuka */}
        <div
          className={`flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5 transition-[grid-template-columns] duration-200 ${
            pilih ? "lg:grid-cols-3" : "lg:grid-cols-4"
          }`}
        >
          {motifs.map((m) => (
            <motion.button
              whileHover={{ y: -3 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              key={m.id}
              type="button"
              onClick={() => setPilihId(m.id === pilihId ? null : m.id)}
              aria-pressed={m.id === pilihId}
              className={`relative text-left bg-white rounded-2xl overflow-hidden border shadow-sm ${
                m.id === pilihId ? "border-[#8B4D20] ring-2 ring-[#D4A62A]" : "border-[#E6DFD5]"
              }`}
            >
              {/* Ornamen batik di sudut kanan atas */}
              <span aria-hidden="true" className="absolute top-0 right-0 z-10 w-16 h-16 pointer-events-none select-none">
                <Image src={ORNAMEN_SUDUT} alt="" fill sizes="64px" className="object-contain object-right-top" />
              </span>

              <span className="relative block w-full aspect-[16/9] bg-[#FAF7F2]">
                <Image src={m.img} alt="" fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" />
              </span>
              <span className="px-3.5 py-2 flex items-center justify-between gap-2">
                <span className={`${greatVibes.className} min-w-0 truncate px-1 text-2xl leading-normal text-[#14233C]`}>{m.name}</span>
                <span className="shrink-0 text-[11px] font-semibold text-[#8B4D20] bg-[#FAF5EB] px-2 py-0.5 rounded-md">
                  {m.count} Gambar
                </span>
              </span>
            </motion.button>
          ))}
        </div>

        {/* Panel preview desktop: geser lurus dari kanan tanpa U-turn */}
        <AnimatePresence mode="popLayout">
          {pilih && (
            <motion.aside
              key="detail-panel"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:block sticky top-24 shrink-0 w-[340px]"
            >
              <div className="ml-5 w-[320px] max-h-[calc(100vh-7rem)] overflow-y-auto bg-white border border-[#E6DFD5] rounded-2xl p-4 shadow-sm">
                <Detail motif={pilih} onClose={tutup} />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Layar kecil: panel muncul dari bawah */}
      <AnimatePresence>
        {pilih && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={SPRING}
            className="lg:hidden fixed inset-x-0 bottom-0 z-50 max-h-[75vh] overflow-y-auto bg-white border-t border-[#E6DFD5] rounded-t-3xl p-5 shadow-2xl"
          >
            <Detail motif={pilih} onClose={tutup} />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}