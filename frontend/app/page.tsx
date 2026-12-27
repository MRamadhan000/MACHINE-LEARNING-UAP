"use client";

import Link from "next/link";
import Image from "next/image";
import { Great_Vibes, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"] });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

export default function HomePage() {
  return (
    <main className={`${jakarta.className} relative w-full min-h-[100dvh] overflow-x-hidden bg-white`}>
      {/* Background full layar dengan fokus elemen batik di bawah */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <Image
          src="/hero2.jpeg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-bottom"
        />
      </div>

      {/* Konten utama di tengah */}
      <section className="relative z-10 min-h-[100dvh] flex flex-col items-center justify-center px-6 pt-12 pb-36 md:pb-44 text-center">
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
          {/* Ornamen / crown di atas judul */}
          <div className="mb-3">
            <Image
              src="/ornamen.png"
              alt="Ornamen batik Batikku"
              width={180}
              height={32}
              priority
              className="object-contain"
            />
          </div>

          <h1 className={`${greatVibes.className} text-7xl md:text-8xl lg:text-9xl text-[#14233C] leading-[1.2] px-2`}>
            Batikku
          </h1>

          <p className={`${cormorant.className} mt-2 text-xl md:text-2xl font-medium text-[#4A5568] leading-relaxed max-w-md`}>
            Klasifikasikan batik Anda untuk mengetahui jenis dari 18 motif batik
          </p>

          <div className="mt-8">
            <Link
              href="/klasifikasi"
              className="relative inline-flex items-center justify-center overflow-hidden px-10 md:px-12 py-4 rounded-full bg-[#8B4D20] hover:bg-[#733E18] active:scale-[0.98] text-white shadow-sm hover:shadow-md transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B4D20]"
            >
              <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-25">
                <defs>
                  <pattern id="kawung-btn" width="28" height="28" patternUnits="userSpaceOnUse">
                    <g fill="none" stroke="white" strokeWidth="0.9">
                      <ellipse cx="7" cy="7" rx="8.5" ry="4.5" transform="rotate(45 7 7)" />
                      <ellipse cx="21" cy="7" rx="8.5" ry="4.5" transform="rotate(-45 21 7)" />
                      <ellipse cx="7" cy="21" rx="8.5" ry="4.5" transform="rotate(-45 7 21)" />
                      <ellipse cx="21" cy="21" rx="8.5" ry="4.5" transform="rotate(45 21 21)" />
                    </g>
                    <circle cx="14" cy="14" r="1.6" fill="white" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#kawung-btn)" />
              </svg>
              <span aria-hidden="true" className="pointer-events-none absolute inset-[5px] rounded-full border border-white/50" />
              <span className="relative font-bold text-base md:text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]">
                Ayo Klasifikasi Sekarang
              </span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}