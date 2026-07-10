import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind klasslarini xavfsiz birlashtirish */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Raqamni probel bilan guruhlash: 300000 -> "300 000".
 * MUHIM: Intl.NumberFormat o'rniga qo'lda formatlash ishlatamiz, chunki Intl
 * server (Node ICU) va brauzerda har xil natija berib, Next.js'da hidratsiya
 * (hydration) xatosiga sabab bo'ladi. Bu usul ikkala tomonda ham bir xil.
 */
export function formatNumber(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** Pul summasini o'zbekcha formatda ko'rsatish: 300000 -> "300 000 so'm" */
export function formatSum(value: number): string {
  return formatNumber(value) + " so'm";
}
