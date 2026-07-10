"use client";

import { motion } from "framer-motion";
import { Trophy, Crosshair } from "lucide-react";
import { leaderboard } from "@/lib/data";
import { formatNumber } from "@/lib/utils";
import { currentGamer } from "@/lib/data";

/**
 * Kiber-reyting (Leaderboard) — eng kuchli geymerlar va ularning "kill"lari.
 */
export function Leaderboard() {
  return (
    <section className="glass-card p-5 shadow-card">
      <h2 className="flex items-center gap-2 text-base font-bold text-brown-50">
        <Trophy className="h-5 w-5 text-brown-300" /> Kiber-reyting
      </h2>

      <ul className="mt-4 space-y-1.5">
        {leaderboard.map((entry, i) => {
          const isMe = entry.cyberId === currentGamer.cyberId;
          return (
            <motion.li
              key={entry.cyberId}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
                isMe
                  ? "border border-brown-300/40 bg-brown-300/10 shadow-glow-sm"
                  : "hover:bg-ink-600/40"
              }`}
            >
              {/* O'rin raqami */}
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold ${
                  entry.rank === 1
                    ? "bg-brown-grad text-ink-900"
                    : entry.rank <= 3
                    ? "bg-brown-700/60 text-brown-100"
                    : "bg-ink-900 text-zinc-500"
                }`}
              >
                {entry.rank}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-200">
                  {entry.name}
                  {isMe && <span className="ml-2 text-xs text-brown-300">(siz)</span>}
                </p>
                <p className="font-mono text-xs text-zinc-500">{entry.cyberId}</p>
              </div>

              <span className="flex items-center gap-1 font-mono text-sm font-semibold text-brown-200">
                <Crosshair className="h-3.5 w-3.5" />
                {formatNumber(entry.kills)}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
