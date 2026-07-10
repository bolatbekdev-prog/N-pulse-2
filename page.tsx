"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, XCircle, CheckCircle2, X, Clock } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Leaderboard } from "@/components/Leaderboard";
import { ClubCard } from "@/components/ClubCard";
import { BookingModal } from "@/components/BookingModal";
import { MapPanel } from "@/components/MapPanel";
import { CS2Background } from "@/components/CS2Background";
import { Landing } from "@/components/Landing";
import { OwnerDashboard } from "@/components/OwnerDashboard";
import { AdminPanel } from "@/components/AdminPanel";
import { useStore } from "@/components/store";
import {
  getAllClubs,
  usePlatform,
  addRoute,
  getTxForGamer,
  markGamerSeen,
} from "@/lib/platform";
import { formatSum } from "@/lib/utils";
import type { Club } from "@/lib/types";

/**
 * Bosh sahifa — rolga qarab tarmoqlanadi:
 *  kirilmagan -> Landing · GAMER -> geymer · CLUB_OWNER -> egasi · ADMIN -> admin panel
 */
export default function HomePage() {
  const { ready, currentUser } = useStore();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 text-brown-300">
          <Activity className="h-6 w-6 animate-pulse" />
          <span className="animate-pulse text-sm">Yuklanmoqda…</span>
        </div>
      </div>
    );
  }

  if (!currentUser) return <Landing />;
  if (currentUser.role === "ADMIN") return <AdminPanel />;
  if (currentUser.role === "CLUB_OWNER") return <OwnerDashboard />;
  return <GamerDashboard />;
}

/* ---------------- Geymer dashboard ---------------- */
function GamerDashboard() {
  const { currentUser } = useStore();
  usePlatform();

  const [bookingClub, setBookingClub] = useState<Club | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapFocus, setMapFocus] = useState<Club | null>(null);

  const clubs = getAllClubs();
  const myTx = getTxForGamer(currentUser!.cyberId);
  // Ko'rilmagan natijalar (qabul/rad) — yuqorida banner sifatida chiqadi
  const alerts = myTx.filter((t) => !t.gamerSeen && t.status !== "PENDING");

  const showOnMap = (club: Club) => {
    setMapFocus(club);
    setMapOpen(true);
  };

  const handleRoute = (club: Club) => {
    if (!currentUser) return;
    addRoute({
      clubId: club.id,
      gamerCyberId: currentUser.cyberId,
      gamerName: `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim() || "Geymer",
      gamerPhone: currentUser.phone || "",
    });
  };

  return (
    <div className="relative min-h-screen pb-24">
      <CS2Background dim />

      <div className="relative z-10">
        <Navbar onOpenMap={() => { setMapFocus(null); setMapOpen(true); }} />

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          {/* Natija bannerlari (o'tkazma qabul qilindi / qilinmadi) */}
          <div className="space-y-3">
            <AnimatePresence>
              {alerts.map((t) => {
                const rejected = t.status === "REJECTED";
                return (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                      rejected
                        ? "border-red-500/40 bg-red-500/10 text-red-200"
                        : "border-brown-300/40 bg-brown-300/10 text-brown-100"
                    }`}
                  >
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {rejected ? <XCircle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
                      {rejected
                        ? "O'tkazma qabul qilinmadi — to'lovni qayta tekshiring"
                        : "To'lov qabul qilindi! Joyingiz band qilindi."}
                    </span>
                    <button onClick={() => markGamerSeen(t.id)} className="rounded-lg p-1 opacity-70 transition hover:opacity-100">
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Mening to'lovlarim + Reyting */}
          <div className="mt-3 grid gap-5 lg:grid-cols-3">
            <MyPayments tx={myTx} />
            <Leaderboard />
          </div>

          {/* Klublar */}
          <div className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-brown-50">Game clublar</h2>
              <button
                onClick={() => { setMapFocus(null); setMapOpen(true); }}
                className="text-sm text-brown-300 transition hover:text-brown-100"
              >
                Xaritada ko'rish →
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {clubs.map((club, i) => (
                <ClubCard key={club.id} club={club} index={i} onBook={setBookingClub} onShowMap={showOnMap} />
              ))}
            </div>
          </div>
        </main>
      </div>

      <BookingModal club={bookingClub} open={!!bookingClub} onClose={() => setBookingClub(null)} />

      <MapPanel
        open={mapOpen}
        clubs={clubs}
        focus={mapFocus}
        onClose={() => setMapOpen(false)}
        onBook={(club) => { setMapOpen(false); setBookingClub(club); }}
        onRoute={handleRoute}
      />
    </div>
  );
}

/* ---------------- Mening to'lovlarim ---------------- */
function MyPayments({ tx }: { tx: ReturnType<typeof getTxForGamer> }) {
  const label: Record<string, { t: string; c: string }> = {
    PENDING: { t: "Kutilmoqda", c: "text-zinc-400 border-brown-700/60" },
    ACCEPTED: { t: "Qabul qilindi", c: "text-brown-200 border-brown-300/40" },
    REJECTED: { t: "Rad etildi", c: "text-red-300 border-red-500/40" },
  };
  return (
    <section className="glass-card p-5 shadow-card lg:col-span-2">
      <h2 className="flex items-center gap-2 text-base font-bold text-brown-50">
        <Clock className="h-5 w-5 text-brown-300" /> Mening to'lovlarim
      </h2>
      {tx.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">
          Hali to'lov yo'q. Klub tanlab, kartaga o'tkazing va skrinshot yuboring.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {tx.map((t) => (
            <li key={t.id} className="flex items-center justify-between rounded-xl border border-brown-700/50 bg-ink-900/40 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-zinc-200">{t.seats} joy · {t.hours} soat</p>
                <p className="font-mono text-xs text-brown-200">{formatSum(t.amount)}</p>
              </div>
              <span className={`rounded-full border px-3 py-1 text-xs font-medium ${label[t.status].c}`}>
                {label[t.status].t}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
