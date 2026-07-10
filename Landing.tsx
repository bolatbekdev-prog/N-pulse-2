"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  Lock,
  Zap,
  MapPin,
  Trophy,
  Gamepad2,
  ArrowRight,
} from "lucide-react";
import { CS2Background } from "./CS2Background";

/**
 * Bosh sahifa (Landing) — ro'yxatdan o'tmagan/kirmagan foydalanuvchilar ko'radi.
 * MUHIM: bu yerda hech qanday funksiya ISHLAMAYDI (nedostupno). Foydalanuvchi
 * platformadan foydalanish uchun avval ro'yxatdan o'tishi/kirishi shart.
 */
export function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <CS2Background />

      <div className="relative z-10">
        {/* Yuqori panel */}
        <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brown-grad shadow-glow">
              <Activity className="h-5 w-5 text-ink-900" />
            </div>
            <span className="text-lg font-bold tracking-tight text-brown-50">
              N<span className="text-brown-300">-</span>pulse
            </span>
          </div>
          <Link href="/register" className="btn-ghost h-10 !px-4">
            Kirish
          </Link>
        </header>

        {/* Hero */}
        <section className="mx-auto max-w-3xl px-4 pt-16 pb-10 text-center sm:pt-24">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-brown-700/60 bg-ink-900/60 px-4 py-1.5 text-xs text-brown-200 backdrop-blur"
          >
            <Zap className="h-3.5 w-3.5 text-brown-300" /> Yagona abonement · Barcha kiberklublar
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-brown-50 sm:text-6xl"
          >
            Sevimli kiberklubingni
            <br />
            <span className="text-glow text-brown-300">onlayn bron</span> qil
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="mx-auto mt-5 max-w-xl text-base text-zinc-400"
          >
            Joy va vaqtni tanla, klub kartasiga to'lovni o'tkaz va chek skrinshotini
            yubor — klub egasi tasdiqlaydi, joyingiz band bo'ladi.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link href="/register" className="btn-primary h-12 w-full px-8 text-base sm:w-auto">
              Ro'yxatdan o'tish <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/register" className="btn-ghost h-12 w-full px-8 text-base sm:w-auto">
              Hisobim bor — Kirish
            </Link>
          </motion.div>
        </section>

        {/* Imkoniyatlar — barchasi "qulflangan" */}
        <section className="mx-auto max-w-5xl px-4 pb-24">
          <div className="grid gap-4 sm:grid-cols-3">
            <Feature
              icon={<Zap className="h-5 w-5" />}
              title="Tezkor to'lov"
              desc="Klub kartasiga o'tkazib, skrinshot yuboring — ega darhol tasdiqlaydi."
              delay={0.24}
            />
            <Feature
              icon={<MapPin className="h-5 w-5" />}
              title="Xarita & Marshrut"
              desc="Eng yaqin klubni top, marshrut chiz va onlayn joy band qil."
              delay={0.3}
            />
            <Feature
              icon={<Trophy className="h-5 w-5" />}
              title="Kiber-reyting"
              desc="Eng kuchli geymerlar reytingida o'z o'rningni egalla."
              delay={0.36}
            />
          </div>

          {/* Qulf bildirgisi */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.44 }}
            className="mx-auto mt-8 flex max-w-md items-center justify-center gap-2 rounded-xl border border-brown-700/50 bg-ink-900/50 px-4 py-3 text-sm text-zinc-400 backdrop-blur"
          >
            <Lock className="h-4 w-4 text-brown-300" />
            Funksiyalardan foydalanish uchun ro'yxatdan o'ting
          </motion.div>
        </section>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
  delay,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card relative overflow-hidden p-5"
    >
      {/* Qulf belgisi — funksiya hozircha yopiq */}
      <span className="absolute right-3 top-3 text-zinc-600">
        <Lock className="h-3.5 w-3.5" />
      </span>
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brown-700/40 text-brown-300">
        {icon}
      </div>
      <h3 className="mt-4 font-bold text-brown-50">{title}</h3>
      <p className="mt-1 text-sm text-zinc-500">{desc}</p>
    </motion.div>
  );
}
