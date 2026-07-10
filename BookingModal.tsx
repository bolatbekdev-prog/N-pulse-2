"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Minus,
  Plus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Users,
  CreditCard,
  Copy,
  Check,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import type { Club } from "@/lib/types";
import { calcCost } from "@/lib/limit";
import { formatSum } from "@/lib/utils";
import { formatCard } from "@/lib/cyberId";
import { freeSeatsOf, getClubCard, usePlatform } from "@/lib/platform";
import { useStore } from "./store";

/**
 * To'lov oynasi (abonementsiz).
 * Geymer: joy/soat tanlaydi -> egasining kartasiga ko'rsatilgan summani o'tkazadi
 * -> to'lov SKRINSHOTINI yuklaydi -> egaga yuboradi (PENDING).
 * Ega tekshirib qabul qiladi/rad etadi.
 */
export function BookingModal({
  club,
  open,
  onClose,
}: {
  club: Club | null;
  open: boolean;
  onClose: () => void;
}) {
  const { submitPayment } = useStore();
  usePlatform();
  const [hours, setHours] = useState(1);
  const [seats, setSeats] = useState(1);
  const [shot, setShot] = useState<string>(""); // skrinshot data URL
  const [copied, setCopied] = useState(false);
  const [done, setDone] = useState(false);

  if (!club) return null;

  const free = freeSeatsOf(club);
  const amount = calcCost(hours, club.pricePerHour) * seats;
  const maxSeats = Math.max(1, free);
  const card = getClubCard(club);
  const canSend = seats >= 1 && seats <= free && !!shot;

  // Skrinshotni o'qib, kichraytirib (kanvas) data URL ga aylantirish
  const onFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1000;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setShot(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const copyCard = () => {
    navigator.clipboard?.writeText(card.number);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSend = () => {
    const res = submitPayment(club, hours, seats, shot);
    if (res.ok) {
      setDone(true);
      setTimeout(() => {
        setDone(false);
        setHours(1);
        setSeats(1);
        setShot("");
        onClose();
      }, 2000);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

          <motion.div
            initial={{ y: "100%", opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="glass-card relative z-10 max-h-[92vh] w-full max-w-md overflow-y-auto p-6 shadow-glow-lg sm:rounded-2xl"
          >
            {done ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center py-8 text-center"
              >
                <CheckCircle2 className="h-16 w-16 text-brown-300 text-glow" />
                <h3 className="mt-4 text-xl font-bold text-brown-50">Skrinshot yuborildi!</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Klub egasi to'lovni tekshiradi. Natijani profilingizda ko'rasiz.
                </p>
              </motion.div>
            ) : (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-brown-50">{club.name}</h3>
                    <p className="text-sm text-zinc-400">{club.specs}</p>
                  </div>
                  <button onClick={onClose} className="rounded-lg p-1 text-zinc-500 transition hover:bg-brown-700/40 hover:text-brown-100">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Soat */}
                <div className="mt-5">
                  <label className="flex items-center gap-2 text-sm text-zinc-400">
                    <Clock className="h-4 w-4 text-brown-300" /> O'yin davomiyligi
                  </label>
                  <Stepper value={hours} suffix="soat" onMinus={() => setHours((h) => Math.max(1, h - 1))} onPlus={() => setHours((h) => Math.min(12, h + 1))} />
                </div>

                {/* Joylar */}
                <div className="mt-4">
                  <label className="flex items-center justify-between text-sm text-zinc-400">
                    <span className="flex items-center gap-2"><Users className="h-4 w-4 text-brown-300" /> Joylar soni</span>
                    <span className="text-xs text-zinc-500">{free} ta bo'sh</span>
                  </label>
                  <Stepper value={seats} suffix="joy" onMinus={() => setSeats((s) => Math.max(1, s - 1))} onPlus={() => setSeats((s) => Math.min(maxSeats, s + 1))} disablePlus={seats >= maxSeats} />
                </div>

                {/* To'lanadigan summa + karta */}
                <div className="mt-5 rounded-xl border border-brown-700/50 bg-ink-900/50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-400">To'lov summasi</span>
                    <span className="font-mono text-lg font-bold text-brown-200">{formatSum(amount)}</span>
                  </div>
                  <p className="mt-3 mb-1.5 flex items-center gap-1.5 text-xs text-zinc-500">
                    <CreditCard className="h-3.5 w-3.5 text-brown-300" /> Shu kartaga o'tkazing:
                  </p>
                  <div className="flex items-center justify-between rounded-lg border border-brown-700/60 bg-ink-900/70 px-3 py-2.5">
                    <div>
                      <p className="font-mono text-sm text-brown-100">{formatCard(card.number)}</p>
                      <p className="text-[11px] uppercase tracking-wide text-zinc-500">{card.holder}</p>
                    </div>
                    <button onClick={copyCard} className="rounded-lg p-2 text-zinc-500 transition hover:text-brown-200" aria-label="Nusxalash">
                      {copied ? <Check className="h-4 w-4 text-brown-300" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Skrinshot yuklash */}
                <div className="mt-4">
                  <label className="flex items-center gap-2 text-sm text-zinc-400">
                    <ImageIcon className="h-4 w-4 text-brown-300" /> To'lov skrinshoti
                  </label>
                  {shot ? (
                    <div className="mt-2 flex items-center gap-3 rounded-xl border border-brown-700/60 bg-ink-900/50 p-2">
                      <img src={shot} alt="skrinshot" className="h-16 w-16 rounded-lg object-cover" />
                      <span className="flex-1 text-xs text-zinc-400">Skrinshot tayyor</span>
                      <button onClick={() => setShot("")} className="rounded-lg p-2 text-zinc-500 hover:text-red-300" aria-label="O'chirish">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-brown-700/60 bg-ink-900/40 py-6 text-zinc-500 transition hover:border-brown-300/60 hover:text-brown-200">
                      <Upload className="h-5 w-5" />
                      <span className="text-xs">To'lov chekini (skrinshot) yuklang</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                    </label>
                  )}
                </div>

                {free === 0 && (
                  <p className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    <AlertTriangle className="h-4 w-4" /> Hozircha bo'sh joy yo'q.
                  </p>
                )}

                <button onClick={handleSend} disabled={!canSend} className="btn-primary mt-6 w-full">
                  Egaga skrinshot yuborish
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Stepper({
  value,
  suffix,
  onMinus,
  onPlus,
  disablePlus,
}: {
  value: number;
  suffix: string;
  onMinus: () => void;
  onPlus: () => void;
  disablePlus?: boolean;
}) {
  return (
    <div className="mt-3 flex items-center justify-between rounded-xl border border-brown-700/60 bg-ink-900/60 p-2">
      <button onClick={onMinus} className="btn-ghost h-11 w-11 !px-0" aria-label="Kamaytirish">
        <Minus className="h-4 w-4" />
      </button>
      <div className="text-center">
        <span className="font-mono text-3xl font-bold text-brown-50">{value}</span>
        <span className="ml-1 text-sm text-zinc-500">{suffix}</span>
      </div>
      <button onClick={onPlus} disabled={disablePlus} className="btn-ghost h-11 w-11 !px-0" aria-label="Oshirish">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
