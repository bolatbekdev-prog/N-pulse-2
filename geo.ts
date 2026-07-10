import { nukusClubLocations } from "./nukus-clubs";

export interface NearestClub {
  club: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  phoneNumber?: string;
}

export function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const radiusKm = 6371;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return radiusKm * c;
}

export function getNearestClub(userLat: number, userLon: number): NearestClub | null {
  let nearest = nukusClubLocations[0];
  let minDistance = Number.POSITIVE_INFINITY;

  for (const club of nukusClubLocations) {
    const distance = haversine(userLat, userLon, club.latitude, club.longitude);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = club;
    }
  }

  if (!nearest) return null;

  return {
    club: nearest.name,
    latitude: nearest.latitude,
    longitude: nearest.longitude,
    distanceKm: Math.round(minDistance * 1000) / 1000,
    phoneNumber: nearest.phone_number === "none" ? undefined : nearest.phone_number,
  };
}
