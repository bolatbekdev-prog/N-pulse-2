"use client";

/**
 * Orqa fon — Counter-Strike 2 gameplay videosi (YouTube).
 * Video butun ekranni qoplaydi (cover), ovozsiz va uzluksiz takrorlanadi.
 * Ustiga qora gradient + "scanline" qatlami qo'yiladi — matn o'qilishi va
 * "gamerskiy" his uchun.
 *
 * dim=true  -> dashboard uchun juda xira (matn ustun bo'lsin)
 * dim=false -> auth sahifasi uchun yorqinroq (taassurot uchun)
 */

// CS2 rasmiy 4K gameplay treyleri
const CS2_VIDEO_ID = "TttznVjzgic";

export function CS2Background({ dim = false }: { dim?: boolean }) {
  const src =
    `https://www.youtube.com/embed/${CS2_VIDEO_ID}` +
    `?autoplay=1&mute=1&controls=0&loop=1&playlist=${CS2_VIDEO_ID}` +
    `&playsinline=1&modestbranding=1&showinfo=0&rel=0&iv_load_policy=3&disablekb=1`;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* 16:9 iframe doim ekranni to'liq qoplaydi */}
      <iframe
        title="CS2 background"
        src={src}
        allow="autoplay; encrypted-media"
        className={`absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 ${
          dim ? "opacity-25 blur-[2px]" : "opacity-60"
        }`}
      />

      {/* Qora gradient qatlam — o'qilishi uchun */}
      <div
        className={`absolute inset-0 ${
          dim
            ? "bg-ink-900/85"
            : "bg-gradient-to-b from-ink-900/80 via-ink-900/55 to-ink-900/90"
        }`}
      />

      {/* Jigarrang neon "vignette" */}
      <div className="absolute inset-0 [background:radial-gradient(120%_120%_at_50%_50%,transparent_45%,rgba(7,6,5,0.85)_100%)]" />

      {/* Scanline qatlami — CRT/gamer effekti */}
      <div className="absolute inset-0 opacity-[0.07] [background:repeating-linear-gradient(0deg,#fff_0px,#fff_1px,transparent_1px,transparent_3px)]" />
    </div>
  );
}
