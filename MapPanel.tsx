"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { X, Map as MapIcon } from "lucide-react";
import type { Club } from "@/lib/types";

// Leaflet faqat brauzerda ishlaydi -> SSR o'chirilgan dynamic import
const ClubMap = dynamic(() => import("./ClubMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-zinc-500">
      <span className="animate-pulse">Xarita yuklanmoqda…</span>
    </div>
  ),
});

/**
 * Xaritani ochuvchi panel — pastdan "slide-up" effekti bilan chiqadi.
 * Mobile-first: mobilda butun ekranni egallaydi, desktopda katta oyna.
 */
export function MapPanel({
  open,
  clubs,
  focus,
  onClose,
  onBook,
  onRoute,
}: {
  open: boolean;
  clubs: Club[];
  focus: Club | null;
  onClose: () => void;
  onBook: (club: Club) => void;
  /** Geymer marshrut chizganda (klub egasiga ko'rinishi uchun). Egada bo'sh qoldiriladi */
  onRoute?: (club: Club) => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-40 flex flex-col sm:items-center sm:justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            /* w-full + aniq kenglik: flex'dagi avto-margin "stretch"ni buzmasligi uchun */
            className="relative z-10 mt-auto flex h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-brown-700/60 bg-ink-800 shadow-glow-lg sm:mt-0 sm:h-[85vh] sm:w-[92vw] sm:max-w-5xl sm:rounded-3xl sm:border"
          >
            {/* Sarlavha */}
            <div className="flex items-center justify-between border-b border-brown-700/50 px-5 py-4">
              <h3 className="flex items-center gap-2 font-bold text-brown-50">
                <MapIcon className="h-5 w-5 text-brown-300" />
                {focus ? focus.name : "Klublar xaritasi"}
              </h3>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-brown-700/40 hover:text-brown-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Xarita */}
            <div className="relative flex-1">
              <ClubMap clubs={clubs} focus={focus} onBook={onBook} onRoute={onRoute} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
