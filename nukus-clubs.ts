import rawLocations from "./nukus_game_clubs.json";
import type { Club } from "./types";

interface NukusClubLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  phone_number: string;
  url: string;
}

const CLUB_IMAGE =
  "https://images.unsplash.com/photo-1598550476439-6847785fcea6?auto=format&fit=crop&w=800&q=70";

const specs = [
  "Gaming PC · 144Hz · Komfort zona",
  "RTX class PC · 165Hz · Team room",
  "Cyber lounge · Fast internet · Headset",
  "Pro setup · 240Hz · Tournament ready",
];

export const nukusClubLocations = rawLocations as NukusClubLocation[];

export const nukusClubs: Club[] = nukusClubLocations.map((club, index) => ({
  id: `nukus_${club.id}`,
  name: club.name,
  address: "Nukus, Qoraqalpog'iston",
  lat: club.latitude,
  lng: club.longitude,
  phoneNumber: club.phone_number === "none" ? undefined : club.phone_number,
  mapsUrl: club.url || undefined,
  deviceKind: "PC",
  specs: specs[index % specs.length],
  pricePerHour: 15_000 + (index % 4) * 5_000,
  totalSeats: 12 + (index % 5) * 4,
  freeSeats: 4 + (index % 8),
  rating: Number((4.5 + (index % 5) * 0.1).toFixed(1)),
  image: CLUB_IMAGE,
}));
