"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, LogOut, Wallet, CreditCard, Check, ShieldCheck, Receipt } from "lucide-react";
import { AnimatedNumber } from "./AnimatedNumber";
import { useStore } from "./store";
import { formatSum } from "@/lib/utils";
import { formatCard } from "@/lib/cyberId";
import {
  usePlatform,
  getTotalCommission,
  getAdminCard,
  setAdminCard,
  getTransactions,
  COMMISSION_RATE,
} from "@/lib/platform";

export function AdminPanel() {
  const { logout } = useStore();
  usePlatform();

  const saved = getAdminCard();
  const [number, setNumber] = useState(saved.number);
  const [holder, setHolder] = useState(saved.holder);
  const [savedFlash, setSavedFlash] = useState(false);

  const commission = getTotalCommission();
  const accepted = getTransactions().filter((t) => t.status === "ACCEPTED");

  const save = () => {
    setAdminCard(number.replace(/\D/g, ""), holder.trim().toUpperCase());
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1500);
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Yuqori panel */}
      <header className="sticky top-0 z-30 border-b border-brown-700/40 bg-ink-800/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brown-grad shadow-glow">
              <Activity className="h-5 w-5 text-ink-900" />
            </div>
            <div className="leading-tight">
              <span className="text-lg font-bold tracking-tight text-brown-50">
                N<span className="text-brown-300">-</span>pulse
              </span>
              <span className="ml-2 rounded-md border border-brown-700/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brown-300">
                Admin
              </span>
            </div>
          </div>
          <Link href="/" onClick={logout} className="btn-ghost h-10 !px-3" aria-label="Chiqish">
            <LogOut className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold text-brown-50">
          <ShieldCheck className="h-6 w-6 text-brown-300" /> Boshqaruv paneli
        </h1>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Komissiya */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-card relative overflow-hidden p-6 shadow-card"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-brown-300/10 blur-3xl" />
            <span className="flex items-center gap-2 text-sm text-zinc-400">
              <Wallet className="h-4 w-4 text-brown-300" /> Jami komissiya ({Math.round(COMMISSION_RATE * 100)}%)
            </span>
            <div className="mt-4 flex items-end gap-2">
              <AnimatedNumber value={commission} className="font-mono text-4xl font-bold text-brown-50 text-glow" />
              <span className="mb-1 text-lg text-brown-300">so'm</span>
            </div>
            <p className="mt-2 text-xs text-zinc-500">{accepted.length} ta tasdiqlangan tranzaksiyadan</p>
          </motion.section>

          {/* Admin kartasi */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="glass-card p-6 shadow-card"
          >
            <span className="flex items-center gap-2 text-sm text-zinc-400">
              <CreditCard className="h-4 w-4 text-brown-300" /> Komissiya kartasi
            </span>
            {saved.number && (
              <p className="mt-3 font-mono text-sm text-brown-100">
                {formatCard(saved.number)} <span className="text-zinc-500">· {saved.holder}</span>
              </p>
            )}
            <div className="mt-3 space-y-3">
              <input
                className="w-full rounded-xl border border-brown-700/60 bg-ink-900/70 px-4 py-2.5 font-mono text-sm text-zinc-100 outline-none focus:border-brown-300"
                inputMode="numeric"
                placeholder="8600 1234 5678 9012"
                value={formatCard(number)}
                onChange={(e) => setNumber(e.target.value.replace(/\D/g, "").slice(0, 16))}
              />
              <input
                className="w-full rounded-xl border border-brown-700/60 bg-ink-900/70 px-4 py-2.5 text-sm uppercase text-zinc-100 outline-none focus:border-brown-300"
                placeholder="KARTA EGASI"
                value={holder}
                onChange={(e) => setHolder(e.target.value)}
              />
              <button onClick={save} disabled={number.replace(/\D/g, "").length < 16 || holder.trim().length < 3} className="btn-primary w-full">
                {savedFlash ? <><Check className="h-4 w-4" /> Saqlandi</> : "Kartani saqlash"}
              </button>
            </div>
          </motion.section>
        </div>

        {/* Tranzaksiyalar tarixi */}
        <section className="glass-card mt-5 p-5 shadow-card">
          <h2 className="flex items-center gap-2 text-base font-bold text-brown-50">
            <Receipt className="h-5 w-5 text-brown-300" /> Tasdiqlangan tranzaksiyalar
          </h2>
          {accepted.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500">Hozircha tranzaksiya yo'q.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {accepted.map((t) => (
                <li key={t.id} className="flex items-center justify-between rounded-xl border border-brown-700/50 bg-ink-900/40 px-4 py-3 text-sm">
                  <div>
                    <p className="text-zinc-200">{t.gamerName}</p>
                    <p className="text-xs text-zinc-500">{formatSum(t.amount)} · {t.seats} joy</p>
                  </div>
                  <span className="font-mono text-brown-200">+{formatSum(t.adminFee)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

