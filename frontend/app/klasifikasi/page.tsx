"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Great_Vibes, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"] });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:5000";
const TIMEOUT_MS = 60_000; // request pertama bisa lama karena model baru dimuat

type ModelType = "MobileNetV2" | "ResNet50";

const MODELS: { id: ModelType; label: string; path: string }[] = [
  { id: "MobileNetV2", label: "MobileNetV2 (Ringan & Cepat)", path: "/api/mobilenet/predict" },
  { id: "ResNet50", label: "ResNet50 (Akurasi Tinggi)", path: "/api/resnet/predict" },
];

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

type ApiResponse = {
  success: boolean;
  message?: string;
  data?: {
    model: string;
    prediction: string;
    confidence: number;
    explain_ai?: { method: string; heatmap_url: string };
  };
};

type Result = {
  motif: string;
  confidence: number;
  model: ModelType;
  heatmapUrl?: string;
};

export default function KlasifikasiPage() {
  const [selectedModel, setSelectedModel] = useState<ModelType>("MobileNetV2");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [view, setView] = useState<"asli" | "gradcam">("asli");
  const [heatmapError, setHeatmapError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const isReadyToClassify = Boolean(file) && !isClassifying;
  const showHeatmap = view === "gradcam" && Boolean(result?.heatmapUrl);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const resetResult = () => {
    setResult(null);
    setView("asli");
    setHeatmapError(false);
    setErrorMessage(null);
  };

  const applySelectedFile = (selected?: File) => {
    if (!selected) return;
    if (!["image/jpeg", "image/jpg", "image/png"].includes(selected.type)) {
      setErrorMessage("Format harus JPG, JPEG, atau PNG.");
      return;
    }
    if (selected.size > MAX_FILE_SIZE_BYTES) {
      setErrorMessage("Ukuran file maksimal 5MB.");
      return;
    }
    // Batalkan request gambar lama supaya hasilnya tidak tertukar
    abortRef.current?.abort();
    abortRef.current = null;
    setIsClassifying(false);
    resetResult();
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleClassify = async () => {
    if (!file || isClassifying) return;
    const model = MODELS.find((m) => m.id === selectedModel)!;
    const controller = new AbortController();
    abortRef.current = controller;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, TIMEOUT_MS);

    resetResult();
    setIsClassifying(true);

    try {
      const body = new FormData();
      body.append("image", file);

      const res = await fetch(`${API_URL}${model.path}`, {
        method: "POST",
        body,
        signal: controller.signal,
      });
      const json: ApiResponse | null = await res.json().catch(() => null);

      if (!res.ok || !json?.success || !json.data) {
        throw new Error(json?.message ?? `Server gagal memproses gambar (HTTP ${res.status}).`);
      }
      if (controller.signal.aborted) return;

      const { prediction, confidence, explain_ai } = json.data;
      setResult({
        motif: prediction,
        confidence: Math.min(100, Math.max(0, Number(confidence))),
        model: model.id,
        // ?t= mencegah browser menampilkan heatmap lama dari cache
        heatmapUrl: explain_ai?.heatmap_url ? `${explain_ai.heatmap_url}?t=${Date.now()}` : undefined,
      });
    } catch (err) {
      if (controller.signal.aborted && !timedOut) return;
      setErrorMessage(
        timedOut
          ? "Server terlalu lama merespons. Coba lagi."
          : err instanceof TypeError
            ? `Tidak bisa terhubung ke ${API_URL}. Pastikan server menyala dan CORS aktif.`
            : (err as Error).message
      );
    } finally {
      clearTimeout(timer);
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsClassifying(false);
      }
    }
  };

  return (
    <main className={`${jakarta.className} w-full bg-white`}>
      <section
        id="klasifikasi"
        className="relative min-h-screen w-full overflow-hidden flex items-center justify-center px-6 py-8 md:px-10 lg:px-16"
      >
        <Image src="/bg2.jpeg" alt="" fill className="object-fill opacity-90 pointer-events-none select-none z-0" />

        <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="mb-1.5">
              <Image src="/ornamen.png" alt="" width={160} height={26} className="object-contain" />
            </div>

            <h1 className={`${greatVibes.className} text-5xl md:text-[3.25rem] text-[#14233C] leading-[1.15]`}>
              Klasifikasi Batik Anda
            </h1>
            <p className={`${cormorant.className} mt-1 text-lg font-semibold text-[#4A5568] leading-snug max-w-md`}>
              Unggah foto kain batik Anda untuk mendeteksi motif dari 18 jenis batik tradisional
            </p>

            <div className="relative overflow-hidden mt-4 bg-white/95 backdrop-blur-sm border border-[#E6DFD5] rounded-2xl p-5 shadow-sm">
              <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none select-none opacity-85">
                <Image src="/border.png" alt="" fill sizes="64px" className="object-contain object-right-top" />
              </div>

              <p className="text-xs md:text-sm font-semibold text-[#14233C] mb-2.5">Pilih Model Arsitektur CNN:</p>

              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                {MODELS.map((m) => {
                  const on = selectedModel === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedModel(m.id)}
                      disabled={isClassifying}
                      aria-pressed={on}
                      className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all border disabled:cursor-not-allowed disabled:opacity-70 ${
                        on ? "bg-[#8B4D20] text-white border-[#8B4D20]" : "bg-white text-[#4A5568] border-[#D8CFC3] hover:bg-[#FAF7F2]"
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border text-[9px] ${
                          on ? "bg-white text-[#8B4D20] border-white" : "border-[#B8AEA2]"
                        }`}
                      >
                        {on ? "✓" : ""}
                      </span>
                      {m.label}
                    </button>
                  );
                })}
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  applySelectedFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#D8CFC3] bg-[#FCFBF9] hover:border-[#8B4D20]/60 transition-colors rounded-xl py-5 px-4 flex flex-col items-center justify-center text-center cursor-pointer"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={(e) => {
                    applySelectedFile(e.target.files?.[0]);
                    e.target.value = ""; // agar file yang sama bisa dipilih lagi
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="hidden"
                />
                <div className="relative w-12 h-12 mb-2">
                  <Image src="/upload.png" alt="Ikon unggah gambar batik" fill className="object-contain" />
                </div>
                <p className="text-sm font-semibold text-[#14233C] break-all">
                  {file?.name ?? "Seret dan lepas foto batik di sini, atau telusuri"}
                </p>
                <p className="text-[11px] text-[#718096] mt-0.5">Mendukung format JPG, PNG, JPEG (Maks. 5MB)</p>
                <button
                  type="button"
                  className="mt-3 px-5 py-1.5 rounded-full bg-[#8B4D20] hover:bg-[#733E18] text-white text-xs font-bold transition-colors"
                >
                  Unggah Gambar
                </button>
              </div>

              <div className="mt-4 flex flex-col items-center">
                <button
                  type="button"
                  onClick={handleClassify}
                  disabled={!isReadyToClassify}
                  title={!file ? "Unggah gambar batik terlebih dahulu" : undefined}
                  className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-[#8B4D20] hover:bg-[#733E18] active:scale-[0.98] disabled:bg-[#B8A99A] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 text-white text-sm font-bold shadow-sm transition-all"
                >
                  {isClassifying ? (
                    <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" aria-hidden="true" />
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0" aria-hidden="true">
                      <path d="M5 3v4M3 5h4M6 17v4M4 19h4M13 3l1.5 4.5L19 9l-4.5 1.5L13 15l-1.5-4.5L7 9l4.5-1.5L13 3z" />
                    </svg>
                  )}
                  <span>{isClassifying ? "Memproses..." : "Mulai Klasifikasi"}</span>
                </button>
                {errorMessage && (
                  <p role="alert" className="text-[11px] font-medium text-[#9B2C2C] mt-2 text-center">
                    {errorMessage}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative bg-white/95 backdrop-blur-sm border border-[#E6DFD5] rounded-2xl p-5 shadow-sm overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none select-none opacity-85">
                <Image src="/border.png" alt="" fill className="object-contain object-right-top" />
              </div>

              <h2 className={`${greatVibes.className} text-3xl md:text-4xl leading-tight text-[#14233C] mb-2 relative z-10`}>
                Hasil Klasifikasi
              </h2>

              <div className="w-full h-40 md:h-44 bg-[#FAF7F2] border border-[#EAE2D6] rounded-xl flex items-center justify-center overflow-hidden mb-3.5">
                {showHeatmap && heatmapError ? (
                  <p className="text-xs text-[#9B2C2C]">Heatmap gagal dimuat dari server.</p>
                ) : (
                  <div className="relative w-32 h-32 md:w-36 md:h-36">
                    <Image
                      src={showHeatmap ? result!.heatmapUrl! : previewUrl || "/bg.jpeg"}
                      alt={showHeatmap ? "Heatmap Grad-CAM" : "Gambar batik yang diunggah"}
                      fill
                      unoptimized={Boolean(previewUrl)}
                      onError={() => showHeatmap && setHeatmapError(true)}
                      className="object-cover rounded-lg"
                    />
                  </div>
                )}
              </div>

              {result?.heatmapUrl && (
                <div className="flex justify-center gap-2 mb-3">
                  {(["asli", "gradcam"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setView(v)}
                      aria-pressed={view === v}
                      className={`px-4 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                        view === v ? "bg-[#8B4D20] text-white border-[#8B4D20]" : "border-[#D8CFC3] text-[#4A5568] hover:bg-[#FAF7F2]"
                      }`}
                    >
                      {v === "asli" ? "Gambar Asli" : "Grad-CAM"}
                    </button>
                  ))}
                </div>
              )}

              {showHeatmap && (
                <p className="text-[11px] text-center text-[#718096] mb-3">
                  Area berwarna hangat umumnya paling memengaruhi prediksi model.
                </p>
              )}

              {!result ? (
                <div aria-live="polite" className="bg-[#FCFBF9] border border-[#EAE2D6] rounded-xl p-6 text-center">
                  <p className={`text-xs text-[#4A5568] ${isClassifying ? "animate-pulse" : ""}`}>
                    {isClassifying
                      ? `Menganalisis gambar dengan ${selectedModel}...`
                      : "Unggah gambar, lalu tekan Mulai Klasifikasi untuk melihat hasilnya."}
                  </p>
                </div>
              ) : (
                <div aria-live="polite">
                  <div className="relative bg-[#FCFBF9] border border-[#EAE2D6] rounded-xl p-3.5">
                    <div className="absolute -top-1 right-3.5 w-8 h-10 pointer-events-none select-none">
                      <Image src="/badge.png" alt="" fill className="object-contain object-top" />
                    </div>
                    <p className="text-xs font-semibold text-[#8B4D20] pr-10">Motif Terdeteksi</p>
                    <p className={`${greatVibes.className} text-4xl leading-normal text-[#14233C] pr-10`}>{result.motif}</p>
                    <p className="text-xs font-medium text-[#4A5568] mt-1">
                      Tingkat Keyakinan: <span className="text-[#14233C] font-semibold">{result.confidence.toFixed(2)}%</span>
                    </p>
                    <div className="w-full h-2 bg-[#E8E2D8] rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#8B4D20] to-[#D4A62A] rounded-full transition-all duration-500"
                        style={{ width: `${result.confidence}%` }}
                      />
                    </div>
                    <p className="text-[11px] font-medium text-[#4A5568] mt-2">
                      Model: <span className="text-[#14233C]">{result.model}</span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}