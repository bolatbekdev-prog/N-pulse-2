"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { calcCost } from "@/lib/limit";
import { createTransaction } from "@/lib/platform";
import type { Club } from "@/lib/types";
import {
  authenticate,
  clearSession,
  getCurrentUser,
  registerUser,
  setSession,
  type AuthUser,
} from "@/lib/auth";

/**
 * Klient tomonidagi global holat (React Context).
 * Autentifikatsiya (login/parol) + to'lov tranzaksiyalari.
 * Abonement (limit) YO'Q — to'lov to'g'ridan-to'g'ri egasi kartasiga,
 * tasdiqlash skrinshot orqali (lib/platform.ts).
 */

interface StoreState {
  ready: boolean;
  currentUser: AuthUser | null;
  register: (user: AuthUser) => { ok: boolean; reason?: string };
  login: (login: string, password: string) => { ok: boolean; reason?: string };
  logout: () => void;

  /**
   * To'lov skrinshotini yuborish (bron). Egasiga bildirishnoma tushadi,
   * ega qabul qilgach joy band bo'ladi.
   */
  submitPayment: (
    club: Club,
    hours: number,
    seats: number,
    screenshot: string
  ) => { ok: boolean; reason?: string; amount?: number };
}

const StoreCtx = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setCurrentUser(getCurrentUser());
    setReady(true);
  }, []);

  const register: StoreState["register"] = (user) => {
    const res = registerUser(user);
    if (res.ok) setCurrentUser(user);
    return res;
  };

  const login: StoreState["login"] = (l, p) => {
    const user = authenticate(l, p);
    if (!user) return { ok: false, reason: "Login yoki parol noto'g'ri" };
    setSession(l);
    setCurrentUser(user);
    return { ok: true };
  };

  const logout: StoreState["logout"] = () => {
    clearSession();
    setCurrentUser(null);
  };

  const submitPayment: StoreState["submitPayment"] = (club, hours, seats, screenshot) => {
    if (!currentUser) return { ok: false, reason: "Avval tizimga kiring" };
    if (!screenshot) return { ok: false, reason: "To'lov skrinshotini yuklang" };

    const amount = calcCost(hours, club.pricePerHour) * seats;
    createTransaction({
      clubId: club.id,
      ownerLogin: (club as any).ownerLogin || "",
      gamerCyberId: currentUser.cyberId,
      gamerName: `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim() || "Geymer",
      gamerPhone: currentUser.phone || "",
      seats,
      hours,
      amount,
      screenshot,
    });
    return { ok: true, amount };
  };

  const value = useMemo(
    () => ({ ready, currentUser, register, login, logout, submitPayment }),
    [ready, currentUser]
  );

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore StoreProvider ichida ishlatilishi kerak");
  return ctx;
}
