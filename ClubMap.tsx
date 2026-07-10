"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import type { Club } from "@/lib/types";
import { formatSum } from "@/lib/utils";
import { getNearestClub } from "@/lib/geo";

/**
 * OpenStreetMap (OSM) integratsiyasi — lokalizatsiya + marshrutizatsiya.
 *  - Foydalanuvchining joriy joylashuvi (geolokatsiya) ko'rsatiladi.
 *  - "Marshrut" bosilganda OSRM orqali klubgacha yo'l chiziladi.
 *  - onRoute() chaqiriladi -> klub egasiga "geymer kelmoqda" deb ko'rinadi.
 */

// Nukus markazi — geolokatsiya bo'lmasa zaxira nuqta
const DEFAULT_POS: [number, number] = [42.4531, 59.6103];

function pulseIcon(active: boolean) {
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:26px;height:26px;">
      <span style="position:absolute;inset:0;border-radius:9999px;
        background:radial-gradient(circle,#c8923f 0%,#7a5320 70%);
        box-shadow:0 0 ${active ? 22 : 12}px ${active ? 4 : 1}px rgba(200,146,63,.7);
        border:2px solid #f7efe3;"></span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

// Foydalanuvchi (geymer) markeri — ko'k nuqta
const userIcon = L.divIcon({
  className: "",
  html: `<div style="position:relative;width:22px;height:22px;">
    <span style="position:absolute;inset:0;border-radius:9999px;background:#3b82f6;
      box-shadow:0 0 14px 2px rgba(59,130,246,.7);border:2px solid #fff;"></span></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function FlyTo({ club }: { club: Club | null }) {
  const map = useMap();
  useEffect(() => {
    if (club) map.flyTo([club.lat, club.lng], 15, { duration: 1.1 });
  }, [club, map]);
  return null;
}

function ResizeFix() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 500);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

export default function ClubMap({
  clubs,
  focus,
  onBook,
  onRoute,
}: {
  clubs: Club[];
  focus: Club | null;
  onBook: (club: Club) => void;
  onRoute?: (club: Club) => void;
}) {
  const [userPos, setUserPos] = useState<[number, number]>(DEFAULT_POS);
  const [route, setRoute] = useState<[number, number][]>([]);
  const [routeInfo, setRouteInfo] = useState<{ km: number; min: number } | null>(null);
  const [nearest, setNearest] = useState<string | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  // Lokalizatsiya — foydalanuvchi joylashuvini aniqlash
  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
        () => setUserPos(DEFAULT_POS),
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }
  }, []);

  useEffect(() => {
    const found = getNearestClub(userPos[0], userPos[1]);
    setNearest(found ? `${found.club} · ${found.distanceKm.toFixed(1)} km` : null);
  }, [userPos]);

  const center: [number, number] = focus
    ? [focus.lat, focus.lng]
    : [clubs[0]?.lat ?? DEFAULT_POS[0], clubs[0]?.lng ?? DEFAULT_POS[1]];

  // OSRM orqali marshrut chizish
  const buildRoute = async (club: Club) => {
    setLoadingRoute(true);
    onRoute?.(club); // klub egasiga darhol "kelmoqda" deб ko'rinadi
    try {
      const url =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${userPos[1]},${userPos[0]};${club.lng},${club.lat}` +
        `?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();
      const r = data?.routes?.[0];
      if (r) {
        // GeoJSON [lng,lat] -> Leaflet [lat,lng]
        setRoute(r.geometry.coordinates.map((c: number[]) => [c[1], c[0]]));
        setRouteInfo({ km: r.distance / 1000, min: r.duration / 60 });
      }
    } catch {
      // To'g'ri chiziq bilan zaxira marshrut
      setRoute([userPos, [club.lat, club.lng]]);
      setRouteInfo(null);
    } finally {
      setLoadingRoute(false);
    }
  };

  return (
    <div className="relative h-full w-full">
      <MapContainer center={center} zoom={13} scrollWheelZoom className="h-full w-full">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap"
        />

        <FlyTo club={focus} />
        <ResizeFix />

        {/* Foydalanuvchi joylashuvi */}
        <Marker position={userPos} icon={userIcon}>
          <Popup>Siz shu yerdasiz</Popup>
        </Marker>

        {/* Marshrut chizig'i */}
        {route.length > 0 && (
          <Polyline positions={route} pathOptions={{ color: "#c8923f", weight: 5, opacity: 0.9 }} />
        )}

        {clubs.map((club) => (
          <Marker key={club.id} position={[club.lat, club.lng]} icon={pulseIcon(focus?.id === club.id)}>
            <Popup>
              <div className="min-w-[190px] space-y-1">
                <p className="text-sm font-bold text-ink-900">{club.name}</p>
                <p className="text-xs text-zinc-600">{club.specs}</p>
                <p className="text-xs text-zinc-600">
                  {formatSum(club.pricePerHour)} / soat
                </p>
                {club.phoneNumber && <p className="text-xs text-zinc-600">{club.phoneNumber}</p>}
                {club.mapsUrl && (
                  <a
                    href={club.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-xs font-semibold text-brown-700"
                  >
                    Google Maps
                  </a>
                )}
                <div className="flex gap-1.5 pt-1">
                  <button
                    onClick={() => onBook(club)}
                    className="flex-1 rounded-md bg-gradient-to-br from-brown-300 to-brown-500 px-2 py-1 text-xs font-semibold text-ink-900"
                  >
                    Bron
                  </button>
                  {onRoute && (
                    <button
                      onClick={() => buildRoute(club)}
                      className="flex-1 rounded-md border border-brown-500 px-2 py-1 text-xs font-semibold text-brown-700"
                    >
                      Marshrut
                    </button>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {nearest && (
        <div className="absolute left-4 top-4 z-[1000] max-w-[calc(100%-2rem)] rounded-xl border border-brown-700/60 bg-ink-800/90 px-4 py-2 text-xs text-brown-100 shadow-glow backdrop-blur">
          Eng yaqin klub: {nearest}
        </div>
      )}

      {/* Marshrut ma'lumoti */}
      {(loadingRoute || routeInfo) && (
        <div className="absolute bottom-4 left-1/2 z-[1000] -translate-x-1/2 rounded-xl border border-brown-700/60 bg-ink-800/90 px-4 py-2 text-sm text-brown-100 shadow-glow backdrop-blur">
          {loadingRoute
            ? "Marshrut hisoblanmoqda…"
            : routeInfo
            ? `Masofa: ${routeInfo.km.toFixed(1)} km · ~${Math.round(routeInfo.min)} daqiqa`
            : null}
        </div>
      )}
    </div>
  );
}

