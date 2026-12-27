"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Anton, Instrument_Sans } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";

const display = Anton({ subsets: ["latin"], weight: "400" });
const body = Instrument_Sans({ subsets: ["latin"] });

const models = [
  { id: "vit", short: "ViT-VeriVision", type: "Vision Transformer", acc: "98.4%", desc: "Deteksi pola global & tekstur sintetis" },
  { id: "resnet", short: "ResNet-DeepScan", type: "CNN-Based", acc: "96.8%", desc: "Analisis artefak piksel & mikro-tekstur" },
  { id: "diffu", short: "DiffuGuard v2", type: "Diffusion Detector", acc: "97.2%", desc: "Spesialis Midjourney, DALL-E 3, SD" },
  { id: "gan", short: "GAN-Watch Pro", type: "Generative Models", acc: "95.5%", desc: "Deteksi deepfake & sintesis wajah" },
];

type FileInfo = { name: string; size: string; res: string; format: string; url?: string };

/* TODO: ganti dengan panggilan API. Kembalikan persentase AI (0-100). Sekarang masih angka dummy. */
async function detect(_file: File, _modelId: string): Promise<number> {
  await new Promise((r) => setTimeout(r, 900));
  return 94.2;
}

function Preview({ url, className }: { url?: string; className: string }) {
  return (
    <div className={`overflow-hidden rounded-md bg-gradient-to-br from-stone-300 to-stone-600 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt="Pratinjau gambar" className="h-full w-full object-cover" />}
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-lg shadow-neutral-200/60">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </div>
  );
}

const Arrow = () => <span aria-hidden className="hidden self-center text-3xl text-neutral-400 lg:block">›</span>;

export default function KlasifikasiPage() {
  const [info, setInfo] = useState<FileInfo | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [modelId, setModelId] = useState("vit");
  const [ai, setAi] = useState<number | "loading" | "error" | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef(0);

  const model = models.find((m) => m.id === modelId)!;

  useEffect(() => {
    const url = info?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [info?.url]);

  async function analyze(f: File, m: string) {
    const id = ++request.current;
    setAi("loading");
    try {
      const score = await detect(f, m);
      if (id === request.current) setAi(score);
    } catch {
      if (id === request.current) setAi("error");
    }
  }

  async function pick(f?: File) {
    if (!f || !f.type.startsWith("image/")) return;
    const url = URL.createObjectURL(f);
    const base = {
      name: f.name,
      size: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
      format: f.type.replace("image/", "").toUpperCase(),
      url,
    };
    setFile(f);
    setInfo({ ...base, res: "-" });
    clearResult();
    const img = new window.Image();
    img.onload = () =>
      setInfo((cur) => (cur?.url === url ? { ...cur, res: `${img.naturalWidth} x ${img.naturalHeight}px` } : cur));
    img.src = url;
  }

  function clearResult() {
    request.current++;
    setAi(null);
  }

  function chooseModel(id: string) {
    if (id === modelId) return;
    setModelId(id);
    clearResult();
  }

  function reset() {
    clearResult();
    setFile(null);
    setInfo(null);
    input.current?.click();
  }

  function download() {
    if (typeof ai !== "number" || !info) return;
    const text = `Laporan Analisis VeriLens\nFile: ${info.name}\nModel: ${model.short}\nAI: ${ai.toFixed(1)}%\nNon-AI: ${(100 - ai).toFixed(1)}%\n`;
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "laporan-analisis.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  const score = typeof ai === "number" ? ai : null;
  const isAi = score !== null && score >= 50;
  const human = score === null ? 0 : 100 - score;

  return (
    <MotionConfig reducedMotion="user">
    <main className={`${body.className} min-h-screen bg-[#f3f3f3] px-5 py-10 text-neutral-900`}>
      <header className="mx-auto max-w-xl text-center">
        <p className="text-sm font-medium text-neutral-500">02 — KLASIFIKASI MULTI-MODEL</p>
        <h1 className={`${display.className} mt-3 text-4xl leading-tight md:text-5xl`}>
          Klasifikasi Keaslian Gambar
          <span className="block text-[#ff5f15]">AI vs Non-AI</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-neutral-500">
          Alur instan: Unggah file, pilih model deteksi, dan ketahui hasil analisis beserta persentase keaslian.
        </p>
      </header>

      <section className="relative mx-auto mt-8 flex max-w-[1290px] flex-col gap-5 lg:flex-row lg:justify-center">
        <motion.div layout="position" className="flex min-w-0 lg:max-w-[400px] lg:flex-1">
        <Card title="01. UNGGAH FILE">
          <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />

          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
            className="grid h-48 place-items-center rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 hover:border-[#ff5f15]"
          >
            {info ? (
              <span className="relative block rounded-xl bg-white p-1.5 shadow-lg">
                <Preview url={info.url} className="h-32 w-44" />
                {ai === "loading" && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-x-0 h-0.5 bg-teal-300 shadow-[0_0_12px_4px_rgba(94,234,212,0.6)]"
                    initial={{ top: "8%" }}
                    animate={{ top: "92%" }}
                    transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                  />
                )}
              </span>
            ) : (
              <span className="text-sm text-neutral-500">Klik atau tarik gambar ke sini</span>
            )}
          </button>

          {info && (
            <>
              <div className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                <span aria-hidden className="text-2xl">🖼️</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{info.name}</p>
                  <p className="text-xs text-neutral-500">{info.size}</p>
                </div>
                <span className="whitespace-nowrap rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">✓ Berhasil Diunggah</span>
              </div>
              <button type="button" onClick={() => input.current?.click()} className="text-sm font-semibold hover:text-[#ff5f15]">⇄ Ganti File / Upload Ulang</button>
              <p className="text-center text-xs text-neutral-500">Image resolution: {info.res} • Format: {info.format}</p>
            </>
          )}
        </Card>
        </motion.div>

        <Arrow />

        <motion.div layout="position" className="flex min-w-0 lg:max-w-[420px] lg:flex-1">
        <Card title={`02. PILIH MODEL DETEKSI (${models.length} Model Tersedia)`}>
          <div className="flex flex-col gap-3">
            {models.map((m, i) => {
              const active = m.id === modelId;
              return (
                <label key={m.id} className={`relative flex cursor-pointer gap-3 rounded-xl border p-4 focus-within:ring-2 focus-within:ring-orange-300 ${active ? "border-[#ff5f15] bg-orange-50 shadow-md shadow-orange-100" : "border-neutral-200 hover:border-orange-300"}`}>
                  <input type="radio" name="model" className="sr-only" checked={active} onChange={() => chooseModel(m.id)} />
                  <span aria-hidden className={`grid h-4 w-4 shrink-0 place-items-center rounded-full text-[10px] text-white ${active ? "bg-[#ff5f15]" : "border border-neutral-300"}`}>{active && "✓"}</span>
                  <span>
                    <span className="block text-sm font-semibold">Model {i + 1}: {m.short} ({m.type})</span>
                    <span className="mt-1 block text-xs text-neutral-500">Akurasi {m.acc} • {m.desc}</span>
                  </span>
                  {active && <span className="absolute -top-2.5 right-3 rounded-full bg-[#ff5f15] px-2.5 py-0.5 text-[10px] font-bold text-white">TERPILIH</span>}
                </label>
              );
            })}
          </div>
        </Card>
        </motion.div>

        <AnimatePresence mode="popLayout">
          {ai !== null && (
            <motion.div
              key="hasil"
              className="flex min-w-0 gap-5 lg:max-w-[440px] lg:flex-1"
              initial={{ opacity: 0, x: 60, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              onAnimationComplete={(def) => {
                if (typeof def === "object" && "x" in def && def.x === 0)
                  document.getElementById("hasil")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }}
              id="hasil"
            >
        <Arrow />

        <Card title="03. HASIL KLASIFIKASI">
          <div aria-live="polite" className="flex flex-1 flex-col gap-4">
            {score === null ? (
              <p className="m-auto py-16 text-center text-sm text-neutral-500">
                {ai === "error" ? "Analisis gagal. Klik Mulai Klasifikasi untuk mencoba lagi." : "Menganalisis gambar…"}
              </p>
            ) : (
              <motion.div className="flex flex-col gap-4" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${isAi ? "border-orange-200 bg-orange-50" : "border-emerald-200 bg-emerald-50"}`}>
                  <span className={`rounded-md px-2 py-1 text-xs font-bold text-white ${isAi ? "bg-[#ff5f15]" : "bg-[#16b364]"}`}>{isAi ? "AI GENERATED" : "NON-AI"}</span>
                  <span className={`text-2xl font-bold ${isAi ? "text-[#ff5f15]" : "text-[#16b364]"}`}>{(isAi ? score : human).toFixed(1)}% {isAi ? "AI" : "Non-AI"}</span>
                  <span className="rounded-full bg-white px-2 py-1 text-xs text-neutral-500">VS</span>
                  <span className="text-center font-bold">
                    {(isAi ? human : score).toFixed(1)}%
                    <span className="block text-[10px] font-medium text-neutral-500">{isAi ? "NON-AI" : "AI"}</span>
                  </span>
                </div>

                <p className="text-2xl font-bold">{isAi ? `${score.toFixed(1)}% AI-Generated` : `${human.toFixed(1)}% Foto Asli`}</p>

                <div>
                  <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
                    <motion.span className="bg-[#ff5f15]" initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }} />
                    <span className="flex-1 bg-[#16b364]" />
                  </div>
                  <div className="mt-2 flex justify-between text-xs font-semibold">
                    <span className="text-[#ff5f15]">AI: {score.toFixed(1)}%</span>
                    <span className="text-[#16b364]">Non-AI: {human.toFixed(1)}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                  <ul className="space-y-1 text-xs">
                    <li>Status: <b>{isAi ? "Terindikasi AI" : "Terindikasi Asli"} ({Math.max(score, human) >= 80 ? "High" : "Low"} Confidence)</b></li>
                    <li>Model: <b>{model.short} (Aktif)</b></li>
                    <li>Keaslian / Non-AI: <b>{human.toFixed(1)}%</b></li>
                  </ul>
                  <Preview url={info?.url} className="h-14 w-20 shrink-0" />
                </div>
              </motion.div>
            )}
          </div>

          <button type="button" onClick={download} disabled={score === null} className="relative overflow-hidden rounded-lg bg-neutral-900 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-40">
            ⤓ Unduh Laporan Analisis
            <span aria-hidden className="absolute right-0 top-0 h-full w-8 bg-[#ff5f15] [clip-path:polygon(0_0,100%_0,100%_100%)]" />
          </button>
          <button type="button" onClick={reset} className="rounded-lg border border-neutral-300 py-2 text-sm font-semibold hover:bg-neutral-50">Analisis Gambar Lain</button>
        </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <div className="mt-6 flex min-h-20 flex-col items-center gap-2">
        <AnimatePresence>
          {(ai === null || ai === "error") && (
            <motion.button
              type="button"
              onClick={() => file && analyze(file, modelId)}
              disabled={!file}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              whileHover={file ? { scale: 1.04 } : undefined}
              whileTap={file ? { scale: 0.97 } : undefined}
              className="rounded-xl bg-[#ff5f15] px-10 py-3.5 font-semibold text-white shadow-lg shadow-orange-200 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:shadow-none"
            >
              Mulai Klasifikasi
            </motion.button>
          )}
        </AnimatePresence>
        {!file && <p className="text-sm text-neutral-500">Unggah gambar dulu untuk memulai.</p>}
      </div>
    </main>
    </MotionConfig>
  );
}