"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui";
import { useStore } from "@/lib/store";

function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const up = () => setOnline(navigator.onLine);
    up();
    window.addEventListener("online", up);
    window.addEventListener("offline", up);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", up);
    };
  }, []);
  return online;
}

// Phone: bottom bar with these five. Laptop/desktop: sidebar with every page.
const mobileNav = [
  { href: "/shop", label: "হোম", icon: "home" },
  { href: "/shop/khata", label: "বাকির খাতা", icon: "book" },
  { href: "/shop/voice", label: "বলুন", icon: "mic", center: true },
  { href: "/shop/stock", label: "স্টক", icon: "box" },
  { href: "/shop/chat", label: "সহকারী", icon: "chat" },
];
const sideNav = [
  { href: "/shop", label: "হোম", icon: "home" },
  { href: "/shop/voice", label: "ভয়েস এন্ট্রি", icon: "mic" },
  { href: "/shop/khata", label: "বাকির খাতা", icon: "book" },
  { href: "/shop/stock", label: "স্টক", icon: "box" },
  { href: "/shop/forecast", label: "পূর্বাভাস", icon: "chart" },
  { href: "/shop/order", label: "অর্ডার", icon: "truck" },
  { href: "/shop/memo", label: "মেমো বানান", icon: "receipt" },
  { href: "/shop/scan", label: "মেমো স্ক্যান", icon: "camera" },
  { href: "/shop/chat", label: "AI সহকারী", icon: "chat" },
];

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { shopName, area } = useStore();
  const online = useOnline();
  const isActive = (href: string) => (href === "/shop" ? path === "/shop" : path.startsWith(href));

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  const status = (
    <span className={`chip ${online ? "bg-white/20 text-white" : "bg-accent text-white"}`}>
      <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${online ? "bg-emerald-300" : "bg-white"}`} />
      {online ? "অনলাইন" : "অফলাইন"}
    </span>
  );

  return (
    <div className="min-h-screen lg:flex">
      {/* Sidebar: laptop and desktop */}
      <aside className="hero-grad print:hidden sticky top-0 hidden h-screen w-72 shrink-0 flex-col overflow-y-auto p-5 text-white lg:flex">
        <Link href="/" className="text-2xl font-bold tracking-tight">Dokan<span className="text-pink-200">Mind</span></Link>
        <div className="mt-5 rounded-2xl bg-white/12 p-4 ring-1 ring-white/15">
          <div className="font-semibold leading-tight">{shopName}</div>
          <div className="mt-0.5 text-xs text-white/75">{area}</div>
          <div className="mt-3">{status}</div>
        </div>
        <nav className="mt-5 flex flex-1 flex-col gap-1">
          {sideNav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`flex items-center gap-3.5 rounded-2xl px-4 py-2.5 text-lg transition ${isActive(n.href) ? "bg-white text-brand font-semibold shadow-lg shadow-black/10" : "text-white/85 hover:bg-white/10"}`}
            >
              <Icon name={n.icon} className="h-6 w-6" />
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="rounded-xl px-3 py-2 text-base text-white/80 hover:bg-white/10">← সব পোর্টাল</Link>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        {/* Header: phone and tablet */}
        <header className="hero-grad print:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 text-white shadow-md lg:hidden">
          <div>
            <div className="text-lg font-bold leading-tight">{shopName}</div>
            <div className="text-xs opacity-80">{area}</div>
          </div>
          <div className="flex items-center gap-2">
            {status}
            <Link href="/" className="text-xs underline opacity-85">পোর্টাল</Link>
          </div>
        </header>

        <main className="flex-1 px-4 pb-28 pt-4 sm:px-6 lg:px-10 lg:pb-10 lg:pt-8">
          <div className="mx-auto w-full max-w-2xl lg:max-w-6xl 2xl:max-w-[1500px]">{children}</div>
        </main>

        {/* Bottom bar: phone and tablet */}
        <nav className="print:hidden fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white/95 px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 backdrop-blur lg:hidden">
          {mobileNav.map((n) => {
            if (n.center)
              return (
                <Link key={n.href} href={n.href} className="flex flex-col items-center" aria-label={n.label}>
                  <span className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-linear-to-br from-brand to-[#b06ae8] text-white shadow-lg shadow-brand/40 ring-4 ring-white">
                    <Icon name="mic" className="h-7 w-7" />
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium text-brand">{n.label}</span>
                </Link>
              );
            return (
              <Link key={n.href} href={n.href} className={`flex flex-col items-center py-1.5 text-[11px] ${isActive(n.href) ? "text-brand font-semibold" : "text-muted"}`}>
                <Icon name={n.icon} />
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
