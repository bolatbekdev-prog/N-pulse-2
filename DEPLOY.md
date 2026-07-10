# 🚀 N-pulse — Internetga joylash (Deploy)

Sayt to'liq **klient tomonida** (localStorage) ishlaydi — alohida server yoki
ma'lumotlar bazasi (DB) shart emas. Shu sabab uni bepul **Vercel**'ga bir necha
daqiqada joylash mumkin va **link hammaga ochiq** bo'ladi.

> Eslatma: ma'lumotlar har bir foydalanuvchining brauzerida saqlanadi
> (localStorage). Demak, har bir tashrifchi o'zi ro'yxatdan o'tib, mustaqil
> foydalanadi. Hamma bir umumiy bazani ko'rishi kerak bo'lsa — keyinchalik
> serverli versiya (PostgreSQL + Prisma sxemasi tayyor) qo'shiladi.

---

## ✅ Usul A — Vercel CLI (eng tez, GitHub shart emas)

Loyiha papkasida (`C:\Users\Acer\N-pulse`) terminal oching va ketma-ket:

```bash
# 1. Vercel CLI ni ishga tushirish (o'rnatishsiz)
npx vercel login        # brauzer ochiladi — email/GitHub bilan bir marta kiring

# 2. Birinchi (preview) deploy — savollarga Enter bosib o'taversangiz bo'ladi
npx vercel

# 3. Doimiy (production) link olish
npx vercel --prod
```

Oxirgi buyruq sizga doimiy ommaviy link beradi, masalan:
**`https://n-pulse.vercel.app`** — uni istalgan odamga yuborsangiz bo'ladi.

---

## ✅ Usul B — GitHub + Vercel paneli (kelajakda avtomatik yangilanish uchun)

1. GitHub'da yangi (bo'sh) repozitoriy yarating, masalan `n-pulse`.
2. Ushbu papkada (allaqachon git tayyor):
   ```bash
   git remote add origin https://github.com/<foydalanuvchi>/n-pulse.git
   git branch -M main
   git push -u origin main
   ```
3. [vercel.com](https://vercel.com) → **Add New → Project → Import** → `n-pulse`'ni tanlang → **Deploy**.

Endi har `git push` qilganingizda sayt avtomatik yangilanadi.

---

## ⚙️ Sozlamalar (ikkala usul uchun bir xil)
- **Framework:** Next.js (Vercel avtomatik aniqlaydi)
- **Build Command:** `npm run build` (Prisma client avtomatik generatsiya bo'ladi)
- **Environment Variables:** shart emas (sayt klient tomonida ishlaydi).
  - Faqat kelajakda DB ulasangiz `DATABASE_URL` qo'shiladi.

---

## 🎮 CS2 video foni
Fon YouTube'dan yuklanadi — deploy qilingan saytda ham internet orqali ishlaydi.
Hech qanday qo'shimcha sozlash kerak emas.
