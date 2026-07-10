/**
 * Noyob "Cyber ID" generatori — masalan "NP-7K42Q".
 * Chalkashtiradigan belgilar (0/O, 1/I) ataylab olib tashlangan.
 *
 * Eslatma: Math.random faqat klient hodisasi (submit) ichida chaqiriladi,
 * shu sabab SSR/hidratsiya muammosi bo'lmaydi.
 */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateCyberId(length = 5): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return `NP-${code}`;
}

/** Telefon raqamini O'zbekiston formatiga keltirish: +998 90 123 45 67 */
export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^998/, "").slice(0, 9);
  const p = digits;
  let out = "+998";
  if (p.length > 0) out += " " + p.slice(0, 2);
  if (p.length > 2) out += " " + p.slice(2, 5);
  if (p.length > 5) out += " " + p.slice(5, 7);
  if (p.length > 7) out += " " + p.slice(7, 9);
  return out;
}

/** Telefon to'liq (9 raqam) kiritilganmi? */
export function isValidPhone(raw: string): boolean {
  return raw.replace(/\D/g, "").replace(/^998/, "").length === 9;
}

/** Plastik karta raqamini 4 talab guruhlash: "8600123412345678" -> "8600 1234 1234 5678" */
export function formatCard(raw: string): string {
  return raw
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}
