# N-pulse Android ⚡

Kiberklublar va geymerlarni birlashtiruvchi, **yagona abonement (Kiber-limit)** asosida ishlaydigan mobil ilova.

## 🎯 Xususiyatlar

- **Kiber-limit tizimi**: AI tokenlari kabi ishlaydigan yagona balans tizimi
- **Kiberklublar katalogi**: Nukus va Toshkentdagi game clublar
- **Bron qilish**: Limit asosida klublarni bron qilish
- **Reyting jadvali**: Geymerlar o'rtasidagi raqobat
- **Qora/jigarrang dizayn**: Premium, minimalistik "Dark" uslub

## 🛠️ Texnologiyalar

- **React Native** + **Expo**: Cross-platform mobile development
- **TypeScript**: Type-safe development
- **Expo Router**: File-based navigation
- **React Native Maps**: Xarita integratsiyasi (kelgusida)
- **Zod**: Validatsiya

## 📁 Struktura

```
n-pulse-android/
├── app/
│   ├── _layout.tsx          # Root layout va navigation
│   ├── index.tsx            # Landing sahifa
│   ├── dashboard.tsx        # Asosiy dashboard
│   ├── booking.tsx          # Bron qilish sahifasi
│   └── map.tsx              # Xarita sahifasi
├── components/              # Reusable komponentlar
├── lib/
│   ├── types.ts             # TypeScript turlari
│   ├── data.ts              # Demo ma'lumotlar
│   └── limit.ts             # Kiber-limit mantiqi
└── assets/                  # Rasm va iconlar
```

## 🚀 O'rnatish va ishga tushirish

### Talablar

- Node.js 18+ 
- npm yoki yarn
- Android Studio (Android build uchun)
- Expo Go app (test uchun)

### Qadamlar

1. **Paketlarni o'rnatish**
```bash
cd n-pulse-android
npm install
```

2. **Dev serverni ishga tushirish**
```bash
npm start
```

3. **Androidda ishga tushirish**

Variant 1 - Expo Go app orqali:
- Expo Go app'ni telefonga o'rnat
- QR kodni skan qil
- Ilova ochiladi

Variant 2 - Android Studio orqali:
```bash
npm run android
```

## 📱 Asosiy ekranlar

### 1. Landing (index.tsx)
- Ilovani kirish sahifasi
- "Boshlash" tugmasi bilan dashboard'ga o'tadi

### 2. Dashboard (dashboard.tsx)
- Foydalanuvchi profili ma'lumotlari
- Kiber-limit karta (balans va progress bar)
- Kiberklublar ro'yxati
- Reyting jadvali

### 3. Booking (booking.tsx)
- Soatlar sonini kiritish
- Narx hisoblash
- Limitdan chegirish
- Bron tasdiqlash

### 4. Map (map.tsx)
- Xarita asosida klublarni ko'rsatish
- Hozircha placeholder, kelgusida react-native-maps

## 💡 Kiber-limit tizimi

Tizim **AI tokenlari** kabi ishlaydi:

1. **To'ldirish** → `User.limit += summa`
2. **O'yin** → `User.limit -= (soat × klub.pricePerHour)`
3. Balans **0** ga tushguncha user **istalgan** klubda o'ynay oladi

## 🔧 Build va deploy

### Development build
```bash
npm run android
```

### Production build
```bash
# Android APK
eas build --platform android

# Android Bundle (Play Store uchun)
eas build --platform android --profile production
```

## 📝 Keyingi qadamlar

- [ ] Backend API integratsiyasi
- [ ] Haqiqiy ma'lumotlar bazasi (PostgreSQL + Prisma)
- [ ] Autentifikatsiya tizimi
- [ ] React Native Maps to'liq integratsiyasi
- [ ] Push notifications
- [ ] Admin panel
- [ ] Payment gateway integratsiyasi

## 🐞 Debugging

```bash
# Loglarni ko'rish
npm start -- --tunnel

# Cache tozalash
npx expo start -c

# Metro bundler restart
npx expo start --clear
```

## 📄 Litsenziya

Bu loyiha N-pulse 2 Next.js loyihasining Android versiyasi.
