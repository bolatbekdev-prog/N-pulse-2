"use client";

import { useEffect, useState } from "react";
import { clubs as demoClubs } from "./data";
import { getUsers } from "./auth";
import type { Club } from "./types";

/** Platforma komissiyasi — har bir tranzaksiyadan ushlanadigan ulush */
export const COMMISSION_RATE = 0.1; // 10%

/**
 * ============================================================
 *  N-pulse — Platforma ma'lumot qatlami (umumiy holat)
 * ============================================================
 *  Geymer va Game Club egasi BIR XIL ma'lumotlarni ko'rishi uchun
 *  bronlar, marshrutlar, bildirishnomalar va daromad localStorage'da
 *  saqlanadi. O'zgarish bo'lганda barcha obunachilar (komponentlar)
 *  qayta render bo'ladi — jonli yangilanish.
 *
 *  Real loyihada bu qatlam server + WebSocket/SSE bilan almashtiriladi.
 * ============================================================
 */

/** Tranzaksiya holati */
export type TxStatus = "PENDING" | "ACCEPTED" | "REJECTED";

/**
 * To'lov tranzaksiyasi.
 * Geymer egasining kartasiga pul o'tkazadi (bank orqali), so'ng sayt orqali
 * to'lov SKRINSHOTINI yuboradi. Ega tekshirib qabul qiladi yoki rad etadi.
 */
export interface Transaction {
  id: string;
  clubId: string;
  ownerLogin: string; // qaysi ega kartasi (bo'sh = demo klub)
  gamerCyberId: string;
  gamerName: string;
  gamerPhone: string;
  seats: number;
  hours: number;
  amount: number; // umumiy summa (so'm)
  adminFee: number; // 10% platforma komissiyasi
  ownerNet: number; // egaga qoladigan qism (bu yerda = amount, komissiya alohida)
  screenshot: string; // to'lov skrinshoti (data URL)
  status: TxStatus;
  gamerSeen: boolean; // geymer natijani (qabul/rad) ko'rdimi
  createdAt: number;
}

export interface RouteRequest {
  id: string;
  clubId: string;
  gamerCyberId: string;
  gamerName: string;
  gamerPhone: string;
  createdAt: number;
}

export interface OwnerNotification {
  id: string;
  clubId: string;
  type: "PAYMENT" | "ROUTE" | "COMMISSION";
  text: string;
  amount?: number;
  createdAt: number;
  read: boolean;
}

const K_TX = "npulse_tx";
const K_ROUTES = "npulse_routes";
const K_NOTIFS = "npulse_notifs";
const K_CLUBS = "npulse_clubs";
const K_ADMIN = "npulse_admin";

const hasWindow = () => typeof window !== "undefined";

/* ---------- past darajadagi o'qish/yozish ---------- */
function read<T>(key: string): T[] {
  if (!hasWindow()) return [];
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}
function write<T>(key: string, val: T[]) {
  if (hasWindow()) localStorage.setItem(key, JSON.stringify(val));
  emit();
}

/* ---------- obuna (pub/sub) — jonli yangilanish ---------- */
const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}
export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key && e.key.startsWith("npulse_")) cb();
  };
  if (hasWindow()) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    if (hasWindow()) window.removeEventListener("storage", onStorage);
  };
}

/** Komponentni platforma o'zgarishlariga ulaydigan hook (re-render uchun) */
export function usePlatform() {
  const [, setTick] = useState(0);
  useEffect(() => subscribe(() => setTick((t) => t + 1)), []);
}

/* ---------- noyob id (Math.random faqat klientda) ---------- */
function uid(prefix: string): string {
  return prefix + "_" + Math.random().toString(36).slice(2, 9);
}

/* ---------- KLUBLAR: demo + egalar yaratgan klublar ---------- */

/** Egaga tegishli klub (Club + qaysi ega yaratgani) */
export interface OwnerClub extends Club {
  ownerLogin: string;
}

/**
 * Google Maps havolasi yoki "lat,lng" matnidan koordinata ajratish.
 * Qo'llab-quvvatlanadigan formatlar:
 *   .../@41.311,69.279,15z   ·   ?q=41.311,69.279   ·   !3d41.311!4d69.279
 *   "41.311, 69.279"
 * Qisqa havola (maps.app.goo.gl) koordinata saqlamaydi -> null qaytadi.
 */
export function parseLatLng(input: string): { lat: number; lng: number } | null {
  if (!input) return null;
  const s = input.trim();
  const patterns = [
    /@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, // .../@lat,lng
    /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/, // !3dlat!4dlng
    /[?&](?:q|query|ll|destination|daddr)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, // q=lat,lng
    /^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/, // "lat, lng"
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m) {
      const lat = parseFloat(m[1]);
      const lng = parseFloat(m[2]);
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
    }
  }
  return null;
}

export interface ClubDraft {
  name: string;
  deviceKind: Club["deviceKind"];
  specs: string;
  address: string; // ko'rsatiladigan manzil nomi
  location: string; // Google Maps havolasi yoki koordinata
  pricePerHour: number;
  totalSeats: number;
}

function getStoredClubs(): OwnerClub[] {
  return read<OwnerClub>(K_CLUBS);
}

/** Faqat shu egaga tegishli klublar */
export function getClubsByOwner(login: string): OwnerClub[] {
  return getStoredClubs().filter((c) => c.ownerLogin === login);
}

/** Yangi klub qo'shish (ro'yxatda yoki keyinroq). Koordinata havoladan olinadi */
export function addClub(ownerLogin: string, draft: ClubDraft): OwnerClub {
  const coord = parseLatLng(draft.location) || { lat: 41.3111, lng: 69.2797 };
  const club: OwnerClub = {
    id: uid("club"),
    ownerLogin,
    name: draft.name,
    address: draft.address || draft.location,
    lat: coord.lat,
    lng: coord.lng,
    deviceKind: draft.deviceKind,
    specs: draft.specs,
    pricePerHour: draft.pricePerHour,
    totalSeats: draft.totalSeats,
    freeSeats: draft.totalSeats,
    rating: 5.0,
    image:
      "https://images.unsplash.com/photo-1598550476439-6847785fcea6?auto=format&fit=crop&w=800&q=70",
  };
  write(K_CLUBS, [club, ...getStoredClubs()]);
  return club;
}

/** Egalar yaratgan barcha klublar */
export function getOwnerClubs(): Club[] {
  return getStoredClubs();
}

/** Barcha klublar (geymer ko'radi): egalar klublari + demo klublar */
export function getAllClubs(): Club[] {
  return [...getStoredClubs(), ...demoClubs];
}

/* ---------- KLUB KARTASI (to'lov qabul qiluvchi) ---------- */

const DEMO_CARD = { number: "8600000000000000", holder: "N-PULSE DEMO" };

/** Klubning to'lov kartasi (egasining kartasi yoki demo) */
export function getClubCard(club: Club): { number: string; holder: string } {
  const ownerLogin = (club as OwnerClub).ownerLogin;
  if (ownerLogin) {
    const owner = getUsers().find((u) => u.login === ownerLogin);
    if (owner?.cardNumber) return { number: owner.cardNumber, holder: owner.cardHolder || "" };
  }
  return DEMO_CARD;
}

/* ---------- TRANZAKSIYALAR ---------- */
export function getTransactions(): Transaction[] {
  return read<Transaction>(K_TX);
}
export function getTxForClub(clubId: string): Transaction[] {
  return getTransactions()
    .filter((t) => t.clubId === clubId)
    .sort((a, b) => b.createdAt - a.createdAt);
}
export function getTxForGamer(cyberId: string): Transaction[] {
  return getTransactions()
    .filter((t) => t.gamerCyberId === cyberId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

/** Klubda band joylar = QABUL QILINGAN tranzaksiyalar joylari */
export function getBusySeats(clubId: string): number {
  return getTxForClub(clubId)
    .filter((t) => t.status === "ACCEPTED")
    .reduce((sum, t) => sum + t.seats, 0);
}

/** Egaga tushgan jami daromad (qabul qilingan to'lovlar, to'liq summa) */
export function getEarnings(clubId: string): number {
  return getTxForClub(clubId)
    .filter((t) => t.status === "ACCEPTED")
    .reduce((sum, t) => sum + t.amount, 0);
}

/** Klubning real bo'sh joylari = baza − band qilinganlar */
export function freeSeatsOf(club: Club): number {
  return Math.max(0, club.totalSeats - getBusySeats(club.id));
}

/**
 * Yangi to'lov tranzaksiyasi (geymer skrinshot yuborganda).
 * Holat = PENDING. Ega tasdiqlagunча joy band bo'lmaydi.
 */
export function createTransaction(t: {
  clubId: string;
  ownerLogin: string;
  gamerCyberId: string;
  gamerName: string;
  gamerPhone: string;
  seats: number;
  hours: number;
  amount: number;
  screenshot: string;
}): Transaction {
  const adminFee = Math.round(t.amount * COMMISSION_RATE);
  const tx: Transaction = {
    ...t,
    id: uid("tx"),
    adminFee,
    ownerNet: t.amount, // egaga to'liq summa ko'rinadi, komissiya alohida
    status: "PENDING",
    gamerSeen: false,
    createdAt: Date.now(),
  };
  write(K_TX, [tx, ...getTransactions()]);

  // Egaga skrinshot bildirishnomasi
  addNotification({
    clubId: t.clubId,
    type: "PAYMENT",
    text: `${t.gamerName} ${t.seats} joy × ${t.hours} soat uchun to'lov skrinshotini yubordi`,
    amount: t.amount,
  });
  return tx;
}

function patchTx(id: string, patch: Partial<Transaction>) {
  write(
    K_TX,
    getTransactions().map((t) => (t.id === id ? { ...t, ...patch } : t))
  );
}

/** Ega to'lovni QABUL QILDI — joy band bo'ladi, komissiya ushlanadi */
export function acceptTransaction(id: string) {
  const tx = getTransactions().find((t) => t.id === id);
  if (!tx) return;
  patchTx(id, { status: "ACCEPTED", gamerSeen: false });

  // Egaga komissiya bildirishnomasi (admin nomi/kartasi ko'rsatilmaydi)
  addNotification({
    clubId: tx.clubId,
    type: "COMMISSION",
    text: `Dasturdan foydalanganingiz uchun 10% mablag' tranzaksiyadan ushlab qolindi`,
    amount: tx.adminFee,
  });
}

/** Ega to'lovni RAD ETDI — geymer profiliga ogohlantirish chiqadi */
export function rejectTransaction(id: string) {
  patchTx(id, { status: "REJECTED", gamerSeen: false });
}

/** Geymer natijani ko'rib bo'ldi (banner yopiladi) */
export function markGamerSeen(id: string) {
  patchTx(id, { gamerSeen: true });
}

/* ---------- ADMIN ---------- */
function readObj<T>(key: string, fallback: T): T {
  if (!hasWindow()) return fallback;
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getAdminCard(): { number: string; holder: string } {
  return readObj(K_ADMIN, { number: "", holder: "" });
}
export function setAdminCard(number: string, holder: string) {
  if (hasWindow()) localStorage.setItem(K_ADMIN, JSON.stringify({ number, holder }));
  emit();
}

/** Platforma jami komissiyasi (barcha qabul qilingan tranzaksiyalardan 10%) */
export function getTotalCommission(): number {
  return getTransactions()
    .filter((t) => t.status === "ACCEPTED")
    .reduce((sum, t) => sum + t.adminFee, 0);
}

/* ---------- MARSHRUTLAR (gamer yo'lda) ---------- */
export function getRoutes(): RouteRequest[] {
  return read<RouteRequest>(K_ROUTES);
}
export function getRoutesForClub(clubId: string): RouteRequest[] {
  return getRoutes().filter((r) => r.clubId === clubId);
}

/** Geymer marshrut orqali klubga yo'l olganda — egaga ko'rinadi */
export function addRoute(r: Omit<RouteRequest, "id" | "createdAt">) {
  // Bitta geymer bir klubga takror yozilmasin
  const existing = getRoutes().filter(
    (x) => !(x.clubId === r.clubId && x.gamerCyberId === r.gamerCyberId)
  );
  const route: RouteRequest = { ...r, id: uid("rt"), createdAt: Date.now() };
  write(K_ROUTES, [route, ...existing]);

  addNotification({
    clubId: r.clubId,
    type: "ROUTE",
    text: `${r.gamerName} marshrut orqali klubingizga kelmoqda`,
  });
  return route;
}

/* ---------- BILDIRISHNOMALAR ---------- */
export function getNotifications(clubId: string): OwnerNotification[] {
  return read<OwnerNotification>(K_NOTIFS)
    .filter((n) => n.clubId === clubId)
    .sort((a, b) => b.createdAt - a.createdAt);
}
export function unreadCount(clubId: string): number {
  return getNotifications(clubId).filter((n) => !n.read).length;
}
export function markAllRead(clubId: string) {
  const all = read<OwnerNotification>(K_NOTIFS).map((n) =>
    n.clubId === clubId ? { ...n, read: true } : n
  );
  write(K_NOTIFS, all);
}
function addNotification(n: Omit<OwnerNotification, "id" | "createdAt" | "read">) {
  const notif: OwnerNotification = {
    ...n,
    id: uid("nt"),
    createdAt: Date.now(),
    read: false,
  };
  write(K_NOTIFS, [notif, ...read<OwnerNotification>(K_NOTIFS)]);
}
