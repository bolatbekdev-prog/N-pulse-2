/** N-pulse — Asosiy ma'lumot turlari (TypeScript) */

/** Foydalanuvchi roli */
export type Role = "GAMER" | "CLUB_OWNER" | "ADMIN";

/** Qurilma turi */
export type DeviceKind = "PC" | "PS";

/** Geymer (oddiy user) */
export interface Gamer {
  id: string;
  cyberId: string; // Tizim avtomatik generatsiya qiladigan noyob ID, masalan "NP-7K42Q"
  firstName: string;
  lastName: string;
  phone: string;
  /** Joriy "Kiber-limit" (balans) — so'mda */
  limit: number;
  /** Reyting statistikasi */
  kills: number;
  rank: number;
}

/** Game club */
export interface Club {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  /** Asosiy qurilma turi */
  deviceKind: DeviceKind;
  /** Qurilma xarakteristikasi (qisqacha) */
  specs: string;
  /** Soatbay narx — so'mda. Limit shu narx asosida chegiriladi */
  pricePerHour: number;
  /** Jami va bo'sh kompyuterlar soni (real vaqtda) */
  totalSeats: number;
  freeSeats: number;
  rating: number;
  image: string;
}

/** Bron holati */
export type BookingStatus = "PENDING" | "ACTIVE" | "FINISHED" | "CANCELLED";

/** Bron yozuvi */
export interface Booking {
  id: string;
  gamerId: string;
  clubId: string;
  hours: number;
  /** Bron ochilganda hisoblangan narx (limitdan ushlanadi) */
  cost: number;
  status: BookingStatus;
  createdAt: string;
}

/** Reyting jadvali yozuvi */
export interface LeaderboardEntry {
  rank: number;
  cyberId: string;
  name: string;
  kills: number;
}
