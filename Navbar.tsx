"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, Map as MapIcon, User, LogOut } from "lucide-react";
import { useStore } from "./store";
import { currentGamer } from "@/lib/data";

/**
 * Yuqori navigatsiya paneli — minimalistik, jigarrang logotip aksenti bilan.
 * Kirgan foydalanuvchi ismi/Cyber ID'sini va chiqish tugmasini ko'rsatadi.
 */
export function Navbar({ onOpenMap }: { onOpenMap: () => void }) {
  const { currentUser, logout } = useStore();
  const name = currentUser?.firstName || currentGamer.firstName;
  const cyberId = currentUser?.cyberId || currentGamer.cyberId;

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-30 border-b border-brown-700/40 bg-ink-800/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Logotip */}
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brown-grad shadow-glow">
            <Activity className="h-5 w-5 text-ink-900" />
          </div>
          <span className="text-lg font-bold tracking-tight text-brown-50">
            N<span className="text-brown-300">-</span>pulse
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={onOpenMap} className="btn-ghost h-10 !px-3 sm:!px-4">
            <MapIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Xarita</span>
          </button>

          {/* Profil */}
          <div className="flex items-center gap-2 rounded-xl border border-brown-700/50 bg-ink-700/60 py-1.5 pl-1.5 pr-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brown-700/70">
              <User className="h-4 w-4 text-brown-200" />
            </div>
            <div className="hidden leading-tight sm:block">
              <p className="max-w-[110px] truncate text-xs font-medium text-zinc-200">{name}</p>
              <p className="font-mono text-[10px] text-brown-300">{cyberId}</p>
            </div>
          </div>

          {/* Chiqish */}
          <Link
            href="/register"
            onClick={logout}
            className="btn-ghost h-10 !px-3"
            aria-label="Chiqish"
          >
            <LogOut className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
