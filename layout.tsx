import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/store";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "N-pulse — Kiber-limit platformasi",
  description:
    "Kiberklublar va geymerlarni birlashtiruvchi yagona abonement platformasi.",
};

// Mobile-first: viewport sozlamalari
export const viewport: Viewport = {
  themeColor: "#0c0a08",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz" className={`${inter.variable} ${mono.variable}`}>
      <body>
        {/* Global holat provideri (kiber-limit, bronlar) */}
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
