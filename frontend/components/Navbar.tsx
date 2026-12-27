"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Alegreya } from "next/font/google";
import { FaBars, FaXmark } from "react-icons/fa6";

const serif = Alegreya({ subsets: ["latin"], weight: "700" });

const NAV_ITEMS = [
  { label: "Dashboard", href: "/" },
  { label: "Klasifikasi", href: "/klasifikasi" },
  { label: "Statistik", href: "/statistik" },
  { label: "Arsitektur", href: "/arsitektur" },
];

const GLASS =
  "border border-white/70 bg-gradient-to-b from-white/80 to-white/50 backdrop-blur-xl backdrop-saturate-[1.8] ring-1 ring-black/5 shadow-[inset_0_1px_0_#fff,0_8px_28px_rgba(20,35,60,0.12)]";
const ACTIVE =
  "bg-gradient-to-b from-[#AD6A36] to-[#7A3F14] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_8px_rgba(122,63,20,0.3)]";
const IDLE = "text-[#3F4A5F] hover:bg-white/80 hover:text-[#14233C]";
const ICON_BUTTON =
  "h-8 w-8 place-items-center rounded-full text-[#14233C] transition-colors hover:bg-white/80";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = (itemClass: string) =>
    NAV_ITEMS.map((item) => {
      // "/" harus sama persis, karena semua alamat diawali "/"
      const isActive =
        item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          aria-current={isActive ? "page" : undefined}
          className={`rounded-full px-3.5 text-[13px] font-medium transition-all duration-300 ${itemClass} ${isActive ? ACTIVE : IDLE}`}
        >
          {item.label}
        </Link>
      );
    });

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 mx-auto w-full max-w-3xl px-3 pt-3">
      <div className={`pointer-events-auto grid h-12 w-full grid-cols-[1fr_auto_1fr] items-center rounded-full pl-4 pr-2 ${GLASS}`}>
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-1.5 justify-self-start">
          <img src="/logo.png" alt="" className="h-6 w-auto object-contain" />
          <span className={`${serif.className} text-lg text-[#14233C]`}>Batikku</span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {links("py-1.5")}
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className={`col-start-3 grid justify-self-end md:hidden ${ICON_BUTTON}`}
        >
          {open ? <FaXmark aria-hidden="true" /> : <FaBars aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav aria-label="Navigasi mobile" className={`pointer-events-auto mt-2 w-full space-y-1 rounded-3xl p-2 md:hidden ${GLASS}`}>
          {links("block py-2.5")}
        </nav>
      )}
    </header>
  );
}