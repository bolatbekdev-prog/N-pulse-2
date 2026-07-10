/**
 * ============================================================
 *  N-pulse — "YAGONA ABONEMENT (KIBER-LIMIT)" MANTIG'I
 * ============================================================
 *  Bu modul tizimning yuragi. U pul yoki "soat" emas, balki
 *  AI tokenlari kabi ishlaydigan yagona LIMIT (balans) ustida
 *  amallarni bajaradi.
 *
 *  Asosiy g'oya:
 *    1. User hisobini to'ldiradi   -> limit += summa
 *    2. Klubda o'ynaydi            -> limit -= (soat * klub narxi)
 *    3. Limit 0 ga tushguncha      -> istalgan klubda o'ynay oladi
 *
 *  Bu funksiyalar SOF (pure) — hech qanday DB yoki UI ga bog'liq emas.
 *  Shu sabab ularni ham serverda (Prisma tranzaksiyasi ichida),
 *  ham brauzerda (oldindan ko'rsatish/preview uchun) ishlatsa bo'ladi.
 * ============================================================
 */

/** Bron narxini hisoblash: soat × klubning soatbay narxi */
export function calcCost(hours: number, pricePerHour: number): number {
  if (hours <= 0) throw new Error("Soat 0 dan katta bo'lishi kerak");
  if (pricePerHour < 0) throw new Error("Narx manfiy bo'la olmaydi");
  return Math.round(hours * pricePerHour);
}

/** Joriy limit shu bronga yetadimi? */
export function canAfford(limit: number, cost: number): boolean {
  return limit >= cost && cost > 0;
}

/** Limitning necha foizi qolganini hisoblash (progress-bar uchun) */
export function limitPercent(current: number, initial: number): number {
  if (initial <= 0) return 0;
  return Math.max(0, Math.min(100, (current / initial) * 100));
}

/**
 * Bron natijasida limitdan mablag'ni chegirish.
 * MUHIM: bu funksiya yangi balansni QAYTARADI, lekin hech narsani
 * o'zgartirmaydi (immutable). Asl yozuvni DB tranzaksiyasi yangilaydi.
 */
export interface DeductionResult {
  ok: boolean;
  cost: number;
  newLimit: number;
  reason?: string;
}

export function deductLimit(
  currentLimit: number,
  hours: number,
  pricePerHour: number
): DeductionResult {
  let cost: number;
  try {
    cost = calcCost(hours, pricePerHour);
  } catch (e) {
    return { ok: false, cost: 0, newLimit: currentLimit, reason: (e as Error).message };
  }

  if (!canAfford(currentLimit, cost)) {
    return {
      ok: false,
      cost,
      newLimit: currentLimit,
      reason: "Kiber-limit yetarli emas. Iltimos, hisobingizni to'ldiring.",
    };
  }

  return { ok: true, cost, newLimit: currentLimit - cost };
}

/**
 * Limit bilan necha soat o'ynash mumkinligini taxminlash (preview).
 * Masalan dashboardda: "Bu klubda ~6 soat o'ynay olasiz".
 */
export function affordableHours(limit: number, pricePerHour: number): number {
  if (pricePerHour <= 0) return 0;
  return Math.floor(limit / pricePerHour);
}
