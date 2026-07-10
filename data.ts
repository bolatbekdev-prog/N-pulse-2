import type { Club, Gamer, LeaderboardEntry } from "./types";

/**
 * Demo (mock) ma'lumotlar.
 * Real loyihada bular API orqali serverdan keladi.
 * Koordinatalar — Nukus game club bazasi + Toshkent demo namunalari.
 */

/** Joriy (tizimga kirgan) geymer */
export const currentGamer: Gamer = {
  id: "u_001",
  cyberId: "NP-7K42Q",
  firstName: "Sardor",
  lastName: "Aliyev",
  phone: "+998 90 123 45 67",
  limit: 215_000, // qolgan kiber-limit
  kills: 14_820,
  rank: 3,
};

/** Boshlang'ich (to'ldirilgan) limit — progress-bar foizi uchun baza */
export const INITIAL_LIMIT = 300_000;

const tashkentDemoClubs: Club[] = [
  {
    id: "c_01",
    name: "Nexus Arena",
    address: "Toshkent, Amir Temur ko'chasi 12",
    lat: 41.3111,
    lng: 69.2797,
    deviceKind: "PC",
    specs: "RTX 4070 · i7-13700 · 240Hz",
    pricePerHour: 18_000,
    totalSeats: 24,
    freeSeats: 7,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=70",
  },
  {
    id: "c_02",
    name: "Phantom Lounge",
    address: "Toshkent, Bunyodkor shoh ko'chasi 4",
    lat: 41.2856,
    lng: 69.2034,
    deviceKind: "PS",
    specs: "PS5 · 4K HDR · DualSense",
    pricePerHour: 25_000,
    totalSeats: 12,
    freeSeats: 2,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=800&q=70",
  },
  {
    id: "c_03",
    name: "Pulse Station",
    address: "Toshkent, Shota Rustaveli 88",
    lat: 41.2995,
    lng: 69.2401,
    deviceKind: "PC",
    specs: "RTX 4060 · i5-13400 · 165Hz",
    pricePerHour: 14_000,
    totalSeats: 30,
    freeSeats: 15,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1605901309584-818e25960a8f?auto=format&fit=crop&w=800&q=70",
  },
  {
    id: "c_04",
    name: "Cyber Vault",
    address: "Toshkent, Mustaqillik 56",
    lat: 41.3201,
    lng: 69.2899,
    deviceKind: "PC",
    specs: "RTX 4080 · i9-14900 · 360Hz",
    pricePerHour: 28_000,
    totalSeats: 18,
    freeSeats: 0,
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1591105575633-922c8897af9b?auto=format&fit=crop&w=800&q=70",
  },
];

export const clubs: Club[] = tashkentDemoClubs;

export const leaderboard: LeaderboardEntry[] = [
  { rank: 1, cyberId: "NP-1A9XZ", name: "Jasur 'Reaper' K.", kills: 28_410 },
  { rank: 2, cyberId: "NP-3M2LP", name: "Diyor 'Ghost' R.", kills: 21_350 },
  { rank: 3, cyberId: "NP-7K42Q", name: "Sardor 'Viper' A.", kills: 14_820 },
  { rank: 4, cyberId: "NP-9Q1WE", name: "Bekzod 'Hawk' T.", kills: 12_005 },
  { rank: 5, cyberId: "NP-5R8TY", name: "Aziz 'Frost' M.", kills: 9_640 },
];
