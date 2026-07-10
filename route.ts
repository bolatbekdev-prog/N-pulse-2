import { NextResponse } from "next/server";
import { z } from "zod";
import { PrismaClient } from "@prisma/client";
import { generateCyberId } from "@/lib/cyberId";

/**
 * POST /api/register — yangi foydalanuvchi (geymer yoki klub egasi) ro'yxati.
 * Geymer uchun noyob Cyber ID generatsiya qilinadi; agar to'qnashuv bo'lsa
 * (juda kam ehtimol), bir necha marta qayta uriniladi.
 */

const prisma = new PrismaClient();

const schema = z.object({
  role: z.enum(["GAMER", "CLUB_OWNER"]),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().min(9),
  // Klub egasi uchun qo'shimcha maydonlar
  club: z
    .object({
      name: z.string().min(2),
      deviceKind: z.enum(["PC", "PS"]),
      specs: z.string().min(2),
      address: z.string().min(3),
      pricePerHour: z.number().int().positive(),
      lat: z.number(),
      lng: z.number(),
    })
    .optional(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, reason: "Noto'g'ri ma'lumot", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const data = parsed.data;

  try {
    // Noyob Cyber ID — to'qnashuvda 5 martagacha qayta urinish
    let cyberId = generateCyberId();
    for (let i = 0; i < 5; i++) {
      const exists = await prisma.user.findUnique({ where: { cyberId } });
      if (!exists) break;
      cyberId = generateCyberId();
    }

    const user = await prisma.user.create({
      data: {
        cyberId,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        role: data.role,
        limit: 0, // boshlang'ich limit 0 — keyin to'ldiriladi
        // Klub egasi bo'lsa, klubni ham yaratamiz
        ...(data.role === "CLUB_OWNER" && data.club
          ? {
              ownedClub: {
                create: {
                  name: data.club.name,
                  deviceKind: data.club.deviceKind,
                  specs: data.club.specs,
                  address: data.club.address,
                  pricePerHour: data.club.pricePerHour,
                  lat: data.club.lat,
                  lng: data.club.lng,
                  totalSeats: 0,
                  freeSeats: 0,
                },
              },
            }
          : {}),
      },
    });

    return NextResponse.json({ ok: true, cyberId: user.cyberId }, { status: 201 });
  } catch (e) {
    // Telefon allaqachon ro'yxatdan o'tgan bo'lsa (unique cheklov)
    return NextResponse.json(
      { ok: false, reason: "Bu telefon raqami allaqachon ro'yxatdan o'tgan" },
      { status: 409 }
    );
  }
}
