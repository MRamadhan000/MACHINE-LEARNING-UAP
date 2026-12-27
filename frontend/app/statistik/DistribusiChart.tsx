"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

type Item = { id: string; name: string; count: number; img: string };

const URUTAN = [
  { key: "default", label: "Asli" },
  { key: "nama", label: "A–Z" },
  { key: "jumlah", label: "Terbanyak" },
] as const;

// Motif kawung cokelat, digambar langsung sebagai SVG
const kawung = (opacity: number) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' fill='none' stroke='#8B4D20' stroke-opacity='${opacity}' stroke-width='1.3'><ellipse cx='20' cy='8' rx='6' ry='11'/><ellipse cx='20' cy='32' rx='6' ry='11'/><ellipse cx='8' cy='20' rx='11' ry='6'/><ellipse cx='32' cy='20' rx='11' ry='6'/><circle cx='20' cy='20' r='2'/><path d='M0 -4L4 0L0 4L-4 0ZM40 -4L44 0L40 4L36 0ZM0 36L4 40L0 44L-4 40ZM40 36L44 40L40 44L36 40Z'/></svg>`,
  )}")`;

// Ornamen belah ketupat bertitik (gaya ceplok) untuk titik-titik sumbu
function Ornamen({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`absolute pointer-events-none ${className}`}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M10 0L20 10L10 20L0 10Z"
        fill="#fff"
        stroke="#8B4D20"
        strokeWidth="2"
      />
      <path d="M10 5L15 10L10 15L5 10Z" fill="#8B4D20" />
      <circle cx="10" cy="10" r="1.6" fill="#E8C25A" />
    </svg>
  );
}

// ===== Ornamen sudut (kanan atas & kiri bawah) =====
const COKELAT = "#8B4D20";
const EMAS = "#D4A62A";

// titik pada busur yang berpusat di sudut (180, 0)
const titik = (r: number, derajat: number) => {
  const t = (derajat * Math.PI) / 180;
  return {
    cx: +(180 - r * Math.cos(t)).toFixed(2),
    cy: +(r * Math.sin(t)).toFixed(2),
  };
};
const busur = (r: number) => `M${180 - r} 0A${r} ${r} 0 0 0 180 ${r}`;

function OrnamenSudut({ posisi }: { posisi: "kanan-atas" | "kiri-bawah" }) {
  const atas = posisi === "kanan-atas";
  const id = `sudut-${posisi}`;

  return (
    // rotasi ada di pembungkus agar tidak tertimpa transform animasi
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute z-0 w-36 h-36 md:w-48 md:h-48 ${
        atas ? "top-0 right-0" : "bottom-0 left-0 rotate-180"
      }`}
    >
      <motion.svg
        viewBox="0 0 180 180"
        className="w-full h-full"
        style={{ transformOrigin: "100% 0%" }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <defs>
          <radialGradient
            id={`${id}-cahaya`}
            cx="180"
            cy="0"
            r="170"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor={EMAS} stopOpacity="0.38" />
            <stop offset="0.6" stopColor={EMAS} stopOpacity="0.12" />
            <stop offset="1" stopColor={EMAS} stopOpacity="0" />
          </radialGradient>
          <pattern
            id={`${id}-kawung`}
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke={COKELAT}
              strokeOpacity="0.2"
              strokeWidth="0.7"
            >
              <circle cx="0" cy="0" r="8" />
              <circle cx="16" cy="0" r="8" />
              <circle cx="0" cy="16" r="8" />
              <circle cx="16" cy="16" r="8" />
            </g>
          </pattern>
        </defs>

        {/* cahaya emas lembut + isian kawung */}
        <rect width="180" height="180" fill={`url(#${id}-cahaya)`} />
        <path d={`${busur(128)}V0Z`} fill={`url(#${id}-kawung)`} />

        {/* cincin berlapis */}
        <g fill="none" stroke={COKELAT}>
          <path d={busur(40)} strokeOpacity="0.45" strokeWidth="2" />
          <path d={busur(106)} strokeOpacity="0.4" strokeWidth="1.5" />
          <path d={busur(114)} strokeOpacity="0.25" strokeWidth="0.8" />
          <path
            d={busur(146)}
            strokeOpacity="0.2"
            strokeWidth="1"
            strokeDasharray="1 6"
            strokeLinecap="round"
          />
        </g>

        {/* kelopak memancar dari sudut */}
        {[9, 27, 45, 63, 81].map((a) => (
          <g key={a} transform={`rotate(${-a} 180 0)`}>
            <path
              d="M134 0Q108-13 82 0Q108 13 134 0Z"
              fill={EMAS}
              fillOpacity="0.22"
              stroke={COKELAT}
              strokeOpacity="0.4"
            />
            <path
              d="M126 0H92"
              stroke={COKELAT}
              strokeOpacity="0.35"
              strokeWidth="0.8"
            />
          </g>
        ))}

        {/* butiran isen-isen */}
        {[6, 18, 30, 42, 54, 66, 78, 84].map((a) => (
          <circle
            key={a}
            {...titik(128, a)}
            r="3"
            fill={COKELAT}
            fillOpacity="0.3"
          />
        ))}
        {[18, 36, 54, 72].map((a) => (
          <circle
            key={a}
            {...titik(94, a)}
            r="2.2"
            fill={EMAS}
            fillOpacity="0.8"
          />
        ))}

        <circle cx="180" cy="0" r="26" fill={COKELAT} fillOpacity="0.2" />
        <circle cx="180" cy="0" r="15" fill={EMAS} fillOpacity="0.55" />
      </motion.svg>
    </div>
  );
}

const TINGGI = 240; // tinggi area batang (px)

export default function DistribusiChart({ data }: { data: Item[] }) {
  const [urutan, setUrutan] =
    useState<(typeof URUTAN)[number]["key"]>("default");
  const [aktif, setAktif] = useState<string | null>(null);

  const sorted = [...data].sort((a, b) =>
    urutan === "nama"
      ? a.name.localeCompare(b.name)
      : urutan === "jumlah"
        ? b.count - a.count
        : 0,
  );
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const maks = Math.max(
    5,
    Math.ceil(Math.max(...data.map((d) => d.count)) / 5) * 5,
  );

  return (
    <MotionConfig reducedMotion="user">
      <div>
        <div className="relative overflow-hidden rounded-2xl bg-white border border-[#E6DFD5] shadow-sm p-4 md:p-5 text-[#14233C]">
          <OrnamenSudut posisi="kanan-atas" />
          <OrnamenSudut posisi="kiri-bawah" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-base font-bold">
                Distribusi Data per Jenis Batik
              </p>
              <p className="text-xs text-[#4A5568] mt-0.5">
                {total} gambar, {data.length} motif. Arahkan kursor ke batang.
              </p>
            </div>
            <div className="flex gap-1 p-1 rounded-full bg-white/90 border border-[#E6DFD5]">
              {URUTAN.map((u) => (
                <button
                  key={u.key}
                  type="button"
                  onClick={() => setUrutan(u.key)}
                  aria-pressed={urutan === u.key}
                  className="relative px-3 py-1 text-xs font-semibold"
                >
                  {urutan === u.key && (
                    <motion.span
                      layoutId="pil-urutan"
                      className="absolute inset-0 rounded-full bg-[#8B4D20]"
                    />
                  )}
                  <span
                    className={`relative ${urutan === u.key ? "text-white" : "text-[#4A5568]"}`}
                  >
                    {u.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative z-10 overflow-x-auto">
            <div className="min-w-[900px] pt-32 pb-2 pl-24 pr-10">
              <div
                className="relative flex items-end gap-2"
                style={{ height: TINGGI }}
              >
                <span className="absolute -left-16 -top-14 text-sm font-bold text-[#8B4D20]">
                  Jumlah gambar
                </span>

                {[1, 0.75, 0.5, 0.25, 0].map((f) => (
                  <div
                    key={f}
                    className="absolute inset-x-0 border-t-2 border-dotted border-[#8B4D20]/30"
                    style={{ bottom: f * TINGGI }}
                  >
                    {f > 0 && (
                      <Ornamen className="w-2.5 h-2.5 -left-[7px] -top-[6px]" />
                    )}
                    <span className="absolute right-full mr-4 -top-2.5 text-[13px] font-semibold tabular-nums">
                      {Math.round(f * maks)}
                    </span>
                  </div>
                ))}

                {/* Sumbu Y dan X: garis titik-titik tebal dengan ornamen */}
                <div className="absolute -left-[5px] -top-3 -bottom-[3px] border-l-[5px] border-dotted border-[#8B4D20]" />
                <div className="absolute -left-[5px] -right-3 -bottom-[5px] border-b-[5px] border-dotted border-[#8B4D20]" />
                <Ornamen className="w-5 h-5 -left-[12px] -top-6" />
                <Ornamen className="w-5 h-5 -left-[12px] -bottom-[13px]" />
                <Ornamen className="w-5 h-5 -right-6 -bottom-[13px]" />

                {sorted.map((d, i) => {
                  const on = aktif === d.id;
                  const redup = aktif !== null && !on;
                  const tinggi = (d.count / maks) * TINGGI;
                  const posisi =
                    i < 3
                      ? "left-0"
                      : i > sorted.length - 4
                        ? "right-0"
                        : "left-1/2 -translate-x-1/2";
                  return (
                    <motion.div
                      layout
                      key={d.id}
                      className={`relative flex-1 h-full flex items-end ${on ? "z-20" : "z-10"}`}
                    >
                      <motion.button
                        type="button"
                        aria-label={`${d.name}: ${d.count} gambar`}
                        onMouseEnter={() => setAktif(d.id)}
                        onMouseLeave={() => setAktif(null)}
                        onFocus={() => setAktif(d.id)}
                        onBlur={() => setAktif(null)}
                        onClick={() => setAktif(d.id)}
                        initial={{ height: 0 }}
                        animate={{
                          height: tinggi,
                          scaleX: on ? 1.3 : 1,
                          opacity: redup ? 0.4 : 1,
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 220,
                          damping: 24,
                        }}
                        className={`relative w-full rounded-t-full overflow-hidden border border-b-0 bg-[#D9C3AE] bg-cover bg-center ${
                          on ? "border-[#8B4D20] shadow-lg" : "border-[#C9AD93]"
                        }`}
                        style={{ backgroundImage: `url('${d.img}')` }}
                      />

                      {/* nama jenis batik */}
                      <span
                        className={`absolute top-full right-1/2 mt-3 origin-top-right -rotate-45 whitespace-nowrap text-[13px] ${on ? "text-[#8B4D20] font-bold" : "text-[#14233C] font-semibold"}`}
                      >
                        {d.name}
                      </span>

                      <AnimatePresence>
                        {on && (
                          <div
                            className={`absolute ${posisi} pointer-events-none`}
                            style={{ bottom: tinggi + 10 }}
                          >
                            <motion.div
                              initial={{ opacity: 0, y: 10, scale: 0.9 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 6 }}
                              className="w-48 flex items-center gap-2.5 p-2 rounded-xl bg-white border border-[#E6DFD5] text-[#14233C] shadow-xl"
                            >
                              <span
                                className="w-14 h-14 shrink-0 rounded-lg bg-cover bg-center"
                                style={{ backgroundImage: `url('${d.img}')` }}
                              />
                              <span>
                                <span className="block text-xs font-bold">
                                  {d.name}
                                </span>
                                <span className="block text-sm font-bold text-[#8B4D20]">
                                  {d.count} gambar
                                </span>
                                <span className="block text-[10px] text-[#4A5568]">
                                  {((d.count / total) * 100).toFixed(1)}% dari
                                  dataset
                                </span>
                              </span>
                            </motion.div>
                          </div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
              <p className="mt-28 text-center text-sm font-bold text-[#8B4D20]">
                Jenis batik
              </p>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
