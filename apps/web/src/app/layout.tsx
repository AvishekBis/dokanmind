import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const bn = Hind_Siliguri({ variable: "--font-bn", subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "DokanMind — পাড়ার দোকানের AI ম্যানেজার",
  description: "ডিজিটাল খাতা না, ডিজিটাল ম্যানেজার। বাংলা ভয়েস, চাহিদার পূর্বাভাস, অটো-অর্ডার ও বাকি আদায়।",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { themeColor: "#6d4ae0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${bn.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
