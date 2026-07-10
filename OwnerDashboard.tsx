"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  LogOut,
  Wallet,
  Monitor,
  Users,
  Navigation,
  Bell,
  Phone,
  MapPin,
  CreditCard,
  CheckCircle2,
  Plus,
  X,
  XCircle,
  Gamepad2,
  Store,
  Image as ImageIcon,
} from "lucide-react";
import { AnimatedNumber } from "./AnimatedNumber";
import { MapPanel } from "./MapPanel";
import { useStore } from "./store";
import { formatSum } from "@/lib/utils";
import { formatCard } from "@/lib/cyberId";
import {
  usePlatform,
  getClubsByOwner,
  addClub,
  parseLatLng,
  getBusySeats,
  getEarnings,
  getTxForClub,
  acceptTransaction,
  rejectTransaction,
  getRoutesForClub,
  getNotifications,
  unreadCount,
  markAllRead,
} from "@/lib/platform";
import type { DeviceKind } from "@/lib/types";

/**
 * Game Club egasi boshqaruv paneli.
 *  - Ega ABONEMENT TO'LAMAYDI — daromad oladi (o'z plastik kartasiga).
 *  - Ega faqat O'Z klub(lar)ini ko'radi, RAQOBATCHILARNI ko'rmaydi.
 *  - Bron qilinganda joylar avtomatik band bo'ladi + to'lov + bildirishnoma.
 *  - Marshrutda kelayotgan geymerlar real vaqtda ko'rinadi.
 *  - Yangi klub qo'shganda karta ma'lumoti avtomatik chiqadi.
 */
export function OwnerDashboard() {
  const { currentUser, logout } = useStore();
  usePlatform();
  const [mapOpen, setMapOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const clubs = getClubsByOwner(currentUser!.login);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const club = clubs.find((c) => c.id === selectedId) || clubs[0];

  // Tanlangan klub bildirishnomalarini ko'rib bo'lingach o'qilgan deb belgilaymiz
  useEffect(() => {
    if (club) {
      const t = setTimeout(() => markAllRead(club.id), 2500);
      return () => clearTimeout(t);
    }
  }, [club?.id]);

  const cardNum = currentUser?.cardNumber ? formatCard(currentUser.cardNumber) : "—";
  const holder = currentUser?.cardHolder || "—";

  return (
    <div className="relative min-h-screen pb-24">
      {/* Yuqori panel */}
      <header className="sticky top-0 z-30 border-b border-brown-700/40 bg-ink-800/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brown-grad shadow-glow">
              <Activity className="h-5 w-5 text-ink-900" />
            </div>
            <div className="leading-tight">
              <span className="text-lg font-bold tracking-tight text-brown-50">
                N<span className="text-brown-300">-</span>pulse
              </span>
              <span className="ml-2 rounded-md border border-brown-700/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brown-300">
                Klub egasi
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-brown-700/50 bg-ink-700/60">
              <Bell className="h-4 w-4 text-brown-200" />
              {club && unreadCount(club.id) > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brown-grad px-1 text-[10px] font-bold text-ink-900 shadow-glow animate-pulse-glow">
                  {unreadCount(club.id)}
                </span>
              )}
            </div>
            {club && (
              <button onClick={() => setMapOpen(true)} className="btn-ghost h-10 !px-3 sm:!px-4">
                <MapPin className="h-4 w-4" />
                <span className="hidden sm:inline">Klubim</span>
              </button>
            )}
            <Link href="/" onClick={logout} className="btn-ghost h-10 !px-3" aria-label="Chiqish">
              <LogOut className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Klublar tanlovi + yangi klub qo'shish */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {clubs.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                club?.id === c.id
                  ? "border-brown-300/60 bg-brown-300/10 text-brown-50 shadow-glow-sm"
                  : "border-brown-700/50 bg-ink-900/40 text-zinc-400 hover:border-brown-600"
              }`}
            >
              {c.name}
            </button>
          ))}
          <button onClick={() => setAddOpen(true)} className="btn-ghost h-9 !px-3 text-sm">
            <Plus className="h-4 w-4" /> Yangi klub
          </button>
        </div>

        {!club ? (
          <div className="glass-card p-10 text-center">
            <Store className="mx-auto h-10 w-10 text-brown-300" />
            <p className="mt-3 text-zinc-400">Hali klub qo'shilmagan.</p>
            <button onClick={() => setAddOpen(true)} className="btn-primary mt-5">
              <Plus className="h-4 w-4" /> Klub qo'shish
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-brown-50 sm:text-3xl">{club.name}</h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-500">
                <MapPin className="h-3.5 w-3.5" /> {club.address} · {club.specs}
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              {/* DAROMAD KARTASI */}
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="glass-card relative overflow-hidden p-6 shadow-card lg:col-span-2"
              >
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brown-300/10 blur-3xl" />
                <div className="relative flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-zinc-400">
                    <Wallet className="h-4 w-4 text-brown-300" /> Kartaga tushgan daromad
                  </span>
                </div>
                <div className="relative mt-5 flex items-end gap-2">
                  <AnimatedNumber
                    value={getEarnings(club.id)}
                    className="font-mono text-4xl font-bold tracking-tight text-brown-50 text-glow sm:text-5xl"
                  />
                  <span className="mb-1.5 text-lg font-medium text-brown-300">so'm</span>
                </div>

                {/* Plastik karta ko'rinishi */}
                <div className="relative mt-5 flex items-center justify-between rounded-xl border border-brown-700/60 bg-ink-900/60 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-brown-300" />
                    <div>
                      <p className="font-mono text-sm text-brown-100">{cardNum}</p>
                      <p className="text-[11px] uppercase tracking-wide text-zinc-500">{holder}</p>
                    </div>
                  </div>
                  <span className="text-xs text-zinc-500">{getTxForClub(club.id).filter((t) => t.status === "ACCEPTED").length} to'lov</span>
                </div>
              </motion.section>

              {/* JOYLAR HOLATI */}
              <SeatsCard clubId={club.id} total={club.totalSeats} />
            </div>

            {/* Kutilayotgan to'lovlar (skrinshot tekshirish) */}
            <PendingCard clubId={club.id} />

            {/* Marshrutda kelayotganlar + Bildirishnomalar */}
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              <RoutesCard clubId={club.id} />
              <NotifsCard clubId={club.id} />
            </div>

            {/* Bronlar */}
            <BookingsCard clubId={club.id} />
          </>
        )}
      </main>

      {/* Klub lokatsiyasi xaritada (faqat o'z klubi) */}
      {club && (
        <MapPanel open={mapOpen} clubs={[club]} focus={club} onClose={() => setMapOpen(false)} onBook={() => {}} />
      )}

      {/* Yangi klub qo'shish — karta avtomatik chiqadi */}
      <AddClubModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        cardNumber={cardNum}
        cardHolder={holder}
        onAdd={(draft) => {
          const c = addClub(currentUser!.login, draft);
          setSelectedId(c.id);
          setAddOpen(false);
        }}
      />
    </div>
  );
}

/* ---------------- Joylar holati ---------------- */
function SeatsCard({ clubId, total }: { clubId: string; total: number }) {
  const busy = getBusySeats(clubId);
  const free = Math.max(0, total - busy);
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.05 }}
      className="glass-card p-6 shadow-card"
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm text-zinc-400">
          <Monitor className="h-4 w-4 text-brown-300" /> Joylar holati
        </span>
        <span className="font-mono text-sm text-brown-200">{busy}/{total}</span>
      </div>
      <div className="mt-4 grid grid-cols-6 gap-2">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            title={i < busy ? "Band" : "Bo'sh"}
            className={`flex aspect-square items-center justify-center rounded-md text-[10px] font-bold transition ${
              i < busy
                ? "bg-brown-grad text-ink-900 shadow-glow-sm"
                : "border border-brown-700/50 bg-ink-900/50 text-zinc-600"
            }`}
          >
            {i + 1}
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-between text-xs">
        <span className="text-brown-200">{busy} band</span>
        <span className="text-zinc-500">{free} bo'sh</span>
      </div>
    </motion.section>
  );
}

/* ---------------- Marshrutda kelayotganlar ---------------- */
function RoutesCard({ clubId }: { clubId: string }) {
  const routes = getRoutesForClub(clubId);
  return (
    <section className="glass-card p-5 shadow-card">
      <h2 className="flex items-center gap-2 text-base font-bold text-brown-50">
        <Navigation className="h-5 w-5 text-brown-300" /> Marshrutda kelayotganlar
      </h2>
      {routes.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">Hozircha yo'lda hech kim yo'q.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {routes.map((r) => (
            <li key={r.id} className="flex items-center justify-between rounded-xl border border-brown-700/50 bg-ink-900/40 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-zinc-200">{r.gamerName}</p>
                <p className="font-mono text-xs text-brown-300">{r.gamerCyberId}</p>
              </div>
              <a href={`tel:${r.gamerPhone}`} className="flex items-center gap-1.5 rounded-lg border border-brown-600/60 px-3 py-1.5 text-xs text-brown-100 transition hover:border-brown-300">
                <Phone className="h-3.5 w-3.5" /> {r.gamerPhone}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------------- Bildirishnomalar ---------------- */
function NotifsCard({ clubId }: { clubId: string }) {
  const notifs = getNotifications(clubId);
  return (
    <section className="glass-card p-5 shadow-card">
      <h2 className="flex items-center gap-2 text-base font-bold text-brown-50">
        <Bell className="h-5 w-5 text-brown-300" /> Bildirishnomalar
      </h2>
      {notifs.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">Hozircha bildirishnoma yo'q.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {notifs.slice(0, 8).map((n) => (
            <li key={n.id} className={`flex items-start gap-3 rounded-xl px-4 py-3 ${n.read ? "bg-ink-900/30" : "border border-brown-300/30 bg-brown-300/10"}`}>
              <span className="mt-0.5">
                {n.type === "PAYMENT" ? <CheckCircle2 className="h-4 w-4 text-brown-300" /> : <Navigation className="h-4 w-4 text-brown-300" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-zinc-200">{n.text}</p>
                {n.amount ? <p className="font-mono text-xs font-semibold text-brown-200">+{formatSum(n.amount)}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------------- Kutilayotgan to'lovlar (skrinshot tekshirish) ---------------- */
function PendingCard({ clubId }: { clubId: string }) {
  const pending = getTxForClub(clubId).filter((t) => t.status === "PENDING");
  const [zoom, setZoom] = useState<string | null>(null);
  if (pending.length === 0) return null;
  return (
    <section className="glass-card mt-6 border-brown-300/30 p-5 shadow-glow-sm">
      <h2 className="flex items-center gap-2 text-base font-bold text-brown-50">
        <ImageIcon className="h-5 w-5 text-brown-300" /> Tekshirilishi kerak ({pending.length})
      </h2>
      <ul className="mt-4 space-y-3">
        {pending.map((t) => (
          <li key={t.id} className="rounded-xl border border-brown-700/50 bg-ink-900/40 p-3">
            <div className="flex gap-3">
              {/* Skrinshot */}
              <button onClick={() => setZoom(t.screenshot)} className="shrink-0">
                <img src={t.screenshot} alt="to'lov" className="h-20 w-20 rounded-lg object-cover ring-1 ring-brown-700/60 transition hover:ring-brown-300" />
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-zinc-200">{t.gamerName}</p>
                <p className="text-xs text-zinc-500">{t.seats} joy · {t.hours} soat</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-brown-200">{formatSum(t.amount)}</p>
                <a href={`tel:${t.gamerPhone}`} className="mt-1 inline-flex items-center gap-1 text-xs text-brown-300">
                  <Phone className="h-3 w-3" /> {t.gamerPhone}
                </a>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={() => acceptTransaction(t.id)} className="flex items-center justify-center gap-1.5 rounded-lg bg-brown-grad py-2 text-sm font-semibold text-ink-900 shadow-glow-sm transition hover:brightness-110">
                <CheckCircle2 className="h-4 w-4" /> Qabul qilindi
              </button>
              <button onClick={() => rejectTransaction(t.id)} className="flex items-center justify-center gap-1.5 rounded-lg border border-red-500/40 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/10">
                <XCircle className="h-4 w-4" /> Qabul qilinmadi
              </button>
            </div>
          </li>
        ))}
      </ul>

      {/* Skrinshotni kattalashtirish */}
      <AnimatePresence>
        {zoom && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoom(null)}
          >
            <img src={zoom} alt="to'lov" className="max-h-[85vh] max-w-full rounded-xl" />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------------- Bronlar (qabul qilingan) ---------------- */
function BookingsCard({ clubId }: { clubId: string }) {
  const bookings = getTxForClub(clubId).filter((t) => t.status === "ACCEPTED");
  if (bookings.length === 0) return null;
  return (
    <section className="glass-card mt-6 p-5 shadow-card">
      <h2 className="flex items-center gap-2 text-base font-bold text-brown-50">
        <Users className="h-5 w-5 text-brown-300" /> Tasdiqlangan bronlar
      </h2>
      <ul className="mt-4 space-y-2">
        {bookings.map((b) => (
          <li key={b.id} className="flex items-center justify-between rounded-xl border border-brown-700/50 bg-ink-900/40 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-zinc-200">{b.gamerName}</p>
              <p className="text-xs text-zinc-500">{b.seats} joy · {b.hours} soat · {formatSum(b.amount)}</p>
            </div>
            <a href={`tel:${b.gamerPhone}`} className="flex items-center gap-1.5 rounded-lg border border-brown-600/60 px-3 py-1.5 text-xs text-brown-100 transition hover:border-brown-300">
              <Phone className="h-3.5 w-3.5" /> {b.gamerPhone}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- Yangi klub qo'shish modali ---------------- */
const inputCls =
  "w-full rounded-xl border border-brown-700/60 bg-ink-900/70 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-brown-300 focus:ring-2 focus:ring-brown-300/20";

function AddClubModal({
  open,
  onClose,
  cardNumber,
  cardHolder,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  cardNumber: string;
  cardHolder: string;
  onAdd: (draft: any) => void;
}) {
  const [name, setName] = useState("");
  const [device, setDevice] = useState<DeviceKind>("PC");
  const [specs, setSpecs] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [seats, setSeats] = useState("");

  const locOk = parseLatLng(location) !== null;
  const valid =
    name.trim().length >= 2 && specs.trim().length >= 2 && locOk && Number(price) > 0 && Number(seats) > 0;

  const submit = () => {
    if (!valid) return;
    onAdd({
      name,
      deviceKind: device,
      specs,
      address,
      location,
      pricePerHour: Number(price),
      totalSeats: Number(seats),
    });
    setName(""); setSpecs(""); setAddress(""); setLocation(""); setPrice(""); setSeats("");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ y: "100%", opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="glass-card relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto p-6 shadow-glow-lg sm:rounded-2xl"
          >
            <div className="flex items-start justify-between">
              <h3 className="text-xl font-bold text-brown-50">Yangi klub qo'shish</h3>
              <button onClick={onClose} className="rounded-lg p-1 text-zinc-500 transition hover:bg-brown-700/40 hover:text-brown-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <input className={inputCls} placeholder="Klub nomi" value={name} onChange={(e) => setName(e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                {(["PC", "PS"] as DeviceKind[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDevice(d)}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-medium transition ${
                      device === d
                        ? "border-brown-300/60 bg-brown-300/10 text-brown-100 shadow-glow-sm"
                        : "border-brown-700/50 bg-ink-900/40 text-zinc-400 hover:border-brown-600"
                    }`}
                  >
                    {d === "PC" ? <Monitor className="h-4 w-4" /> : <Gamepad2 className="h-4 w-4" />} {d}
                  </button>
                ))}
              </div>
              <input className={inputCls} placeholder="Xarakteristika · RTX 4070..." value={specs} onChange={(e) => setSpecs(e.target.value)} />
              <input className={inputCls} placeholder="Manzil nomi" value={address} onChange={(e) => setAddress(e.target.value)} />
              <div>
                <input className={inputCls} placeholder="Google Maps havolasi yoki 41.31, 69.27" value={location} onChange={(e) => setLocation(e.target.value)} />
                <span className="mt-1 block text-[11px] text-zinc-600">
                  {location ? (locOk ? "✓ Koordinata topildi" : "Koordinata topilmadi") : "Havola yoki koordinata kiriting"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input className={inputCls + " font-mono"} inputMode="numeric" placeholder="Narx (so'm)" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} />
                <input className={inputCls + " font-mono"} inputMode="numeric" placeholder="Joylar soni" value={seats} onChange={(e) => setSeats(e.target.value.replace(/\D/g, ""))} />
              </div>

              {/* Karta avtomatik chiqadi (o'zgartirib bo'lmaydi) */}
              <div className="rounded-xl border border-brown-700/40 bg-ink-900/40 p-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brown-300/80">
                  <CreditCard className="h-3.5 w-3.5" /> To'lov kartasi (avtomatik)
                </p>
                <p className="font-mono text-sm text-brown-100">{cardNumber}</p>
                <p className="text-[11px] uppercase tracking-wide text-zinc-500">{cardHolder}</p>
              </div>

              <button onClick={submit} disabled={!valid} className="btn-primary w-full">
                <Plus className="h-4 w-4" /> Klub qo'shish
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
