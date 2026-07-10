"use client";

import { motion } from "framer-motion";
import { MapPin, Monitor, Gamepad2, Star, Users, Phone } from "lucide-react";
import type { Club } from "@/lib/types";
import { formatSum } from "@/lib/utils";
import { freeSeatsOf, usePlatform } from "@/lib/platform";

/**
 * Bitta game club kartasi.
 * Klub narxi, xarakteristikasi va real bo'sh joylari ko'rsatiladi.
 */
export function ClubCard({
  club,
  index,
  onBook,
  onShowMap,
}: {
  club: Club;
  index: number;
  onBook: (club: Club) => void;
  onShowMap: (club: Club) => void;
}) {
  usePlatform(); // bo'sh joylar to'lov qabul qilinganda jonli yangilanadi
  const free = freeSeatsOf(club);
  const full = free === 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card group overflow-hidden shadow-card transition-all duration-300 hover:border-brown-300/50 hover:shadow-glow"
    >
      {/* Rasm */}
      <div className="relative h-40 overflow-hidden">
        <img
          src={club.image}
          alt={club.name}
          className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-800 via-ink-800/30 to-transparent" />

        {/* Qurilma turi belgisi */}
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-brown-700/70 bg-ink-900/80 px-3 py-1 text-xs font-medium text-brown-100 backdrop-blur">
          {club.deviceKind === "PC" ? (
            <Monitor className="h-3.5 w-3.5" />
          ) : (
            <Gamepad2 className="h-3.5 w-3.5" />
          )}
          {club.deviceKind}
        </span>

        {/* Bo'sh joylar holati (real vaqtda) */}
        <span
          className={`absolute right-3 top-3 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur ${
            full
              ? "border border-red-500/40 bg-red-500/15 text-red-300"
              : "border border-brown-300/40 bg-brown-300/15 text-brown-100 animate-pulse-glow"
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          {full ? "To'la" : `${free} bo'sh`}
        </span>
      </div>

      {/* Matnli qism */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold text-brown-50">{club.name}</h3>
          <span className="flex items-center gap-1 text-sm text-brown-200">
            <Star className="h-4 w-4 fill-brown-300 text-brown-300" />
            {club.rating}
          </span>
        </div>

        <p className="mt-1 text-sm text-zinc-500">{club.specs}</p>

        <button
          onClick={() => onShowMap(club)}
          className="mt-2 flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-brown-200"
        >
          <MapPin className="h-3.5 w-3.5" /> {club.address}
        </button>

        {club.phoneNumber && (
          <a
            href={`tel:${club.phoneNumber}`}
            className="mt-2 flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-brown-200"
          >
            <Phone className="h-3.5 w-3.5" /> {club.phoneNumber}
          </a>
        )}

        {/* Narx + bo'sh joylar */}
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="font-mono text-xl font-bold text-brown-100">
              {formatSum(club.pricePerHour)}
            </p>
            <p className="text-xs text-zinc-500">soatiga</p>
          </div>
          <p className="text-right text-xs text-zinc-500">
            Bo'sh joylar
            <br />
            <span className="font-semibold text-brown-200">{free} ta</span>
          </p>
        </div>

        <button
          onClick={() => onBook(club)}
          disabled={full}
          className="btn-primary mt-5 w-full"
        >
          {full ? "Joylar to'la" : "Bron qilish"}
        </button>
      </div>
    </motion.article>
  );
}
