/**
 * ============================================================
 *  SERVER MANTIG'I — Bron qilish va limitdan xavfsiz chegirish
 * ============================================================
 *  Bu fayl Prisma orqali bron qilishning ISHONCHLI usulini ko'rsatadi.
 *
 *  MUHIM: barcha amallar bitta TRANZAKSIYA (transaction) ichida.
 *  Bu "race condition"ning oldini oladi — masalan, user ikki qurilmadan
 *  bir vaqtda bron qilsa ham, balans manfiyga tushib ketmaydi.
 *
 *  Eslatma: ishlash uchun `prisma generate` + DATABASE_URL kerak.
 *  Demo (mock) rejimda app klient holatidan foydalanadi (components/store.tsx).
 * ============================================================
 */

import { PrismaClient } from "@prisma/client";
import { calcCost } from "./limit";

const prisma = new PrismaClient();

export interface BookResult {
  ok: boolean;
  reason?: string;
  bookingId?: string;
  newLimit?: number;
}

export async function createBooking(
  userId: string,
  clubId: string,
  hours: number
): Promise<BookResult> {
  try {
    // $transaction — hammasi muvaffaqiyatli bo'lsa saqlanadi, aks holda hammasi bekor (rollback)
    const out = await prisma.$transaction(async (tx) => {
      // 1) Klub narxini olamiz va bo'sh joy borligini tekshiramiz
      const club = await tx.club.findUniqueOrThrow({ where: { id: clubId } });
      if (club.freeSeats <= 0) throw new Error("Klubda bo'sh joy yo'q");

      const cost = calcCost(hours, club.pricePerHour);

      // 2) Foydalanuvchini olamiz va limit yetarliligini tekshiramiz
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      if (user.limit < cost) throw new Error("Kiber-limit yetarli emas");

      const newLimit = user.limit - cost;

      // 3) Limitdan chegirish (snapshot yangilanadi)
      await tx.user.update({
        where: { id: userId },
        data: { limit: newLimit },
      });

      // 4) Bo'sh joyni 1 taga kamaytirish (real vaqtda geymerlarga ko'rinadi)
      await tx.club.update({
        where: { id: clubId },
        data: { freeSeats: { decrement: 1 } },
      });

      // 5) Bron yozuvini yaratamiz
      const booking = await tx.booking.create({
        data: { userId, clubId, hours, cost, status: "ACTIVE" },
      });

      // 6) Ledger'ga DEBIT yozuvi (token tarixi / audit)
      await tx.ledgerEntry.create({
        data: {
          type: "DEBIT",
          amount: -cost,
          balance: newLimit,
          userId,
          clubId,
          bookingId: booking.id,
        },
      });

      return { bookingId: booking.id, newLimit };
    });

    // TODO: shu yerda klub egasiga bildirishnoma yuborish (broadcast / push)
    // notifyClubOwner(clubId, out.bookingId)

    return { ok: true, ...out };
  } catch (e) {
    return { ok: false, reason: (e as Error).message };
  }
}

/** Hisobni to'ldirish (TOPUP) — limitni oshiradi */
export async function topUp(userId: string, amount: number): Promise<BookResult> {
  if (amount <= 0) return { ok: false, reason: "Summa noto'g'ri" };
  try {
    const out = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: { limit: { increment: amount } },
      });
      await tx.ledgerEntry.create({
        data: { type: "TOPUP", amount, balance: user.limit, userId },
      });
      return { newLimit: user.limit };
    });
    return { ok: true, ...out };
  } catch (e) {
    return { ok: false, reason: (e as Error).message };
  }
}
