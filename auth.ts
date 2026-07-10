"use client";

import type { DeviceKind, Role } from "./types";

/**
 * ============================================================
 *  N-pulse — Autentifikatsiya (login / parol) tizimi
 * ============================================================
 *  Demo maqsadida foydalanuvchilar va sessiya BRAUZER xotirasida
 *  (localStorage) saqlanadi. Foydalanuvchi ro'yxatdan o'tганda login
 *  va paroli saqlanadi; keyingi safar o'sha login/parol bilan kira oladi.
 *
 *  ⚠️ ESLATMA: real loyihada parol HECH QACHON ochiq saqlanmaydi —
 *  serverda bcrypt/argon2 bilan xeshlanishi shart. Bu faqat demo.
 * ============================================================
 */

export interface AuthUser {
  role: Role;
  login: string;
  password: string;
  cyberId: string;
  // Geymer maydonlari
  firstName?: string;
  lastName?: string;
  phone?: string;
  // Klub egasi maydonlari
  clubName?: string;
  deviceKind?: DeviceKind;
  specs?: string;
  address?: string;
  pricePerHour?: number;
  totalSeats?: number; // klubdagi jami joylar (kompyuter/PS) soni
  // To'lovlar tushadigan plastik karta (bir marta kiritiladi, qayta ishlatiladi)
  cardNumber?: string;
  cardHolder?: string;
}

/** Saqlangan foydalanuvchini yangilash (masalan, karta ma'lumotini qo'shish) */
export function updateUser(login: string, patch: Partial<AuthUser>) {
  const users = getUsers();
  const idx = users.findIndex((u) => u.login === login);
  if (idx === -1) return;
  users[idx] = { ...users[idx], ...patch };
  if (hasWindow()) localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

const USERS_KEY = "npulse_users";
const SESSION_KEY = "npulse_session";

// ============================================================
//  ADMIN — tizim administratori (oddiy userlar ro'yxatida saqlanmaydi).
//  ⚠️ Login/parolni shu yerdan o'zgartiring.
// ============================================================
export const ADMIN_LOGIN = "admin";
export const ADMIN_PASSWORD = "Npulse@2026";

function adminUser(): AuthUser {
  return { role: "ADMIN", login: ADMIN_LOGIN, password: "", cyberId: "ADMIN" };
}
function isAdminCreds(login: string, password: string): boolean {
  return login.trim().toLowerCase() === ADMIN_LOGIN && password === ADMIN_PASSWORD;
}

const hasWindow = () => typeof window !== "undefined";

/** Barcha ro'yxatdan o'tgan foydalanuvchilar */
export function getUsers(): AuthUser[] {
  if (!hasWindow()) return [];
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users: AuthUser[]) {
  if (hasWindow()) localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/** Yangi foydalanuvchini saqlash. Login band bo'lsa — xato */
export function registerUser(user: AuthUser): { ok: boolean; reason?: string } {
  const users = getUsers();
  const exists = users.some(
    (u) => u.login.toLowerCase() === user.login.toLowerCase()
  );
  if (exists) return { ok: false, reason: "Bu login allaqachon band" };

  users.push(user);
  saveUsers(users);
  setSession(user.login); // ro'yxatdan o'tgach darhol tizimga kiritamiz
  return { ok: true };
}

/** Login va parolni tekshirib, foydalanuvchini qaytarish */
export function authenticate(login: string, password: string): AuthUser | null {
  // Avval admin tekshiriladi (userlar ro'yxatida saqlanmaydi)
  if (isAdminCreds(login, password)) return adminUser();
  const user = getUsers().find(
    (u) => u.login.toLowerCase() === login.trim().toLowerCase()
  );
  if (!user || user.password !== password) return null;
  return user;
}

/** Sessiyani o'rnatish (kim kirganligini eslab qolish) */
export function setSession(login: string) {
  if (hasWindow()) localStorage.setItem(SESSION_KEY, login);
}

export function clearSession() {
  if (hasWindow()) localStorage.removeItem(SESSION_KEY);
}

/** Joriy (tizimga kirgan) foydalanuvchi — sessiya asosida */
export function getCurrentUser(): AuthUser | null {
  if (!hasWindow()) return null;
  const login = localStorage.getItem(SESSION_KEY);
  if (!login) return null;
  if (login === ADMIN_LOGIN) return adminUser();
  return getUsers().find((u) => u.login === login) || null;
}
