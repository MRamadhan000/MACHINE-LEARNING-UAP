"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { Anton, Instrument_Sans } from "next/font/google";

const display = Anton({ subsets: ["latin"], weight: "400" });
const body = Instrument_Sans({ subsets: ["latin"] });

/* Semua angka posisi = piksel pada desain 1344 x 756 */
const at = (x: number, y: number, w: number, h?: number, r = 0): CSSProperties => ({
  left: `${x / 13.44}%`,
  top: `${y / 7.56}%`,
  width: `${w / 13.44}%`,
  height: h ? `${h / 7.56}%` : undefined,
  rotate: `${r}deg`,
});

/* Isi src setelah file ada, mis. "/images/verilens/woman.webp" */
type Photo = { src?: string; tone: string; box: [number, number, number, number, number]; frame?: boolean };

const photos: Photo[] = [
  { tone: "from-amber-200 to-stone-500", box: [88, 160, 100, 135, -14], frame: true },
  { tone: "from-stone-300 to-stone-600", box: [68, 280, 115, 105, -12], frame: true },
  { tone: "from-sky-200 to-emerald-700", box: [196, 202, 106, 145, 8], frame: true },
  { tone: "from-orange-200 to-stone-600", box: [166, 336, 100, 96, -3], frame: true },
  { tone: "from-sky-300 to-orange-400", box: [272, 252, 128, 105, -18] },
  { tone: "from-fuchsia-500 to-indigo-900", box: [316, 296, 130, 108, 6] },
  { tone: "from-cyan-500 to-purple-900", box: [424, 294, 172, 114, 4] },
  { tone: "from-slate-400 to-slate-900", box: [596, 326, 84, 84, 12] },
];

const badges = [
  { text: "REAL PHOTO", x: 189, y: 154, v: "solid" },
  { text: "NON-GENERATED", x: 263, y: 173, v: "green" },
  { text: "REAL", x: 353, y: 200, v: "green" },
  { text: "AI", x: 412, y: 247, v: "orange" },
  { text: "SYNTHETIC", x: 590, y: 288, v: "orange" },
  { text: "EXIF VALID", x: 269, y: 438, v: "green" },
  { text: "REAL PHOTO", x: 212, y: 212, v: "solid", r: 7 },
  { text: "100% AUTHENTIC", x: 273, y: 266, v: "solid", r: -20 },
  { text: "AI GENERATED", x: 413, y: 319, v: "hot", r: -28 },
  { text: "⚠ 85.7% AI", x: 622, y: 340, v: "orange", r: 12 },
];

const badgeStyle: Record<string, string> = {
  solid: "bg-[#16b364] text-white",
  green: "border border-emerald-400 bg-emerald-50 text-emerald-900",
  orange: "border border-orange-300 bg-orange-50 text-orange-900",
  hot: "bg-[#ff5f15] text-white",
};

function PhotoFill({ photo, sizes }: { photo: Photo; sizes: string }) {
  return (
    <div className={`relative h-full w-full overflow-hidden rounded-[6%] bg-gradient-to-br ${photo.tone}`}>
      {photo.src && <Image src={photo.src} alt="" fill sizes={sizes} className="object-cover" />}
    </div>
  );
}

function Tile({ box, className, children }: { box: CSSProperties; className: string; children: ReactNode }) {
  return (
    <div style={box} className={`absolute grid place-items-center rounded-[18%] shadow-xl ${className}`}>
      <svg viewBox="0 0 48 48" className="w-3/5" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </div>
  );
}

function Decorations() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
      {/* layar HP: bezel hitam, isi abu-abu */}
      <div style={at(309, 317, 383, 99)} className="absolute rounded-[1.8cqw] border-[0.55cqw] border-neutral-900 bg-neutral-300 shadow-2xl ring-1 ring-neutral-500">
        <div className="h-full w-full rounded-[1.2cqw] shadow-[inset_0_2px_8px_rgba(0,0,0,0.3)]" />
      </div>

      {photos.map((p, i) => (
        <div key={i} style={at(...p.box)} className={`absolute rounded-[8%] shadow-lg ${p.frame ? "bg-white p-[0.45cqw] pb-[1.4cqw]" : ""}`}>
          <PhotoFill photo={p} sizes={`${Math.ceil(p.box[2] / 13.44)}vw`} />
        </div>
      ))}

      {badges.map((b, i) => (
        <span key={i} style={{ ...at(b.x, b.y, 0, undefined, b.r), width: "auto" }} className={`absolute whitespace-nowrap rounded-[0.3cqw] px-[0.45cqw] py-[0.2cqw] text-[length:clamp(8px,0.82cqw,11px)] font-bold shadow-sm ${badgeStyle[b.v]}`}>
          {b.text}
        </span>
      ))}

      {/* centang */}
      <div style={at(248, 377, 44, 44)} className="absolute grid place-items-center rounded-full border-[0.3cqw] border-emerald-300 bg-[#16b364] text-[length:2cqw] font-bold text-white shadow-lg">✓</div>

      {/* kursor */}
      <svg style={at(360, 398, 82)} viewBox="0 0 64 72" className="absolute drop-shadow-xl">
        <path d="M8 6 56 38 34 41 46 62 35 68 23 46 8 60Z" fill="#262626" stroke="white" strokeWidth="7" strokeLinejoin="round" />
      </svg>

      {/* toggle ON */}
      <div style={at(893, 235, 154, 72, 17)} className="absolute flex items-center justify-between rounded-full border-[0.3cqw] border-white bg-gradient-to-b from-green-500 to-green-700 p-[0.4cqw] shadow-xl">
        <span className="grid aspect-square h-full place-items-center rounded-full bg-white text-[length:1.5cqw] font-bold text-green-700 shadow">ON</span>
        <span className="mr-[0.8cqw] aspect-square h-1/2 rounded-full border-[0.35cqw] border-green-200" />
      </div>

      <Tile box={at(940, 444, 116, 112, 8)} className="bg-neutral-800">
        <path d="M27 6c3 12 6 15 17 18-11 3-14 6-17 18-3-12-6-15-17-18 11-3 14-6 17-18ZM10 30c1 6 3 8 8 9-5 1-7 3-8 9-1-6-3-8-8-9 5-1 7-3 8-9Z" fill="#fcd34d" />
      </Tile>
      <Tile box={at(1030, 482, 112, 108, -13)} className="border border-white bg-white/80 backdrop-blur">
        <path d="M10 30c-4-14 4-22 14-22s17 7 15 18M16 34c-4-12 0-19 8-19s11 6 9 14M22 40c-4-9-4-18 2-18s4 8 6 14" stroke="#525252" />
      </Tile>
      <Tile box={at(1113, 516, 116, 113, -6)} className="bg-gradient-to-br from-blue-400 to-blue-700">
        <path d="M24 4 41 10v13c0 11-7 18-17 22C14 41 7 34 7 23V10Z" fill="#e5e7eb" stroke="#fff" />
        <path d="m15 24 7 7 12-14" stroke="#2563eb" strokeWidth="5" />
      </Tile>
    </div>
  );
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
    </svg>
  );
}

function UploadButton() {
  const [fileName, setFileName] = useState("");
  return (
    <label className="relative flex h-[68px] w-[min(100%,360px)] cursor-pointer rounded-2xl border border-neutral-300 bg-white p-1 shadow-lg focus-within:ring-4 focus-within:ring-orange-300 lg:h-[5.5cqw] lg:w-[28.9cqw] lg:rounded-[1.2cqw] lg:p-[0.3cqw]">
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) setFileName(file.name); // TODO: kirim file ke API deteksi
        }}
      />
      <span className="relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-[inherit] bg-neutral-900 px-12 font-semibold text-white transition hover:bg-neutral-800">
        <UploadIcon />
        <span className="truncate">{fileName || "Upload image"}</span>
        <span className="absolute right-0 top-0 h-3/4 w-[14%] rounded-tr-lg bg-[#ff5f15] [clip-path:polygon(0_0,100%_0,100%_100%)]" />
      </span>
    </label>
  );
}

export default function Page() {
  return (
    <main className={`${body.className} min-h-screen overflow-x-hidden bg-[#f3f3f3] text-neutral-900`}>
      <div className="relative mx-auto w-full max-w-[1344px] pb-10 [container-type:inline-size] lg:aspect-[1344/756] lg:pb-0">
        <header className="relative z-20 flex h-20 items-center justify-between px-5 lg:h-[7.3cqw] lg:px-[6cqw]">
          <a href="#" className={`${display.className} flex items-center gap-2 text-2xl lg:text-[length:2cqw]`}>
            <svg viewBox="0 0 32 32" className="h-[1.1em] w-[1.1em]" aria-hidden>
              <path d="M16 1 29 8.5v15L16 31 3 23.500v-15Z" fill="#ff5f15" />
              <path d="m16 1 5 12M29 8.500 19 18M29 23.500 15 21M16 31l-5-12M3 23.500 13 14M3 8.500 17 11" stroke="#f3f3f3" strokeWidth="1.800" />
            </svg>
            VeriLens
          </a>
          <nav className="hidden gap-[2cqw] text-[length:clamp(12px,1.05cqw,14px)] font-medium md:flex">
            {["Detector ⌄", "Features", "API", "Resources", "Contact us"].map((item) => (
              <a key={item} href="#" className="hover:text-[#ff5f15]">{item}</a>
            ))}
          </nav>
          <a href="#" className="rounded-lg bg-gradient-to-b from-orange-400 to-[#ff5f15] px-7 py-2.5 text-sm font-semibold text-white shadow-md">Log in</a>
        </header>

        <Decorations />

        {/* kartu ringkas untuk HP & tablet */}
        <div aria-hidden className="mt-4 flex justify-center gap-3 lg:hidden">
          {[photos[0], photos[2], photos[6]].map((p, i) => (
            <div key={i} className={`h-32 w-24 rounded-xl bg-white p-1.5 shadow-lg ${["-rotate-6", "rotate-2", "rotate-6"][i]}`}>
              <PhotoFill photo={p} sizes="96px" />
            </div>
          ))}
        </div>

        <section className="flex flex-col items-center px-5 text-center lg:px-0">
          <h1 className={`${display.className} mt-6 text-[length:18vw] leading-[1.17] lg:mt-[4cqw] lg:text-[length:8.9cqw]`}>
            <span className="block">Detection</span>
            <span className="block lg:translate-x-[20cqw]">that feels</span>
            <span className="block text-[#ff5f15]">effortless</span>
          </h1>
          <p className="mt-2 max-w-[440px] text-base text-neutral-600 lg:mt-[0.8cqw] lg:max-w-[34cqw] lg:text-[length:clamp(12px,1.2cqw,16px)]">
            Instantly distinguish AI-generated visuals from authentic photography using advanced machine learning.
          </p>
          <div className="relative z-20 mt-6 flex w-full justify-center lg:mt-[2.1cqw]">
            <UploadButton />
          </div>
        </section>
      </div>
    </main>
  );
}