import Link from "next/link";
import type { ReactNode } from "react";

export function PortalShell({ title, subtitle, role, children }: { title: string; subtitle: string; role: string; children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="hero-grad text-white shadow-md">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-3">
          <Link href="/" className="text-xl font-bold">
            Dokan<span className="text-pink-200">Mind</span>
          </Link>
          <nav className="flex gap-1 text-sm">
            <Link href="/shop" className="rounded-lg px-3 py-1.5 text-white/85 hover:bg-white/10">দোকানদার</Link>
            <Link href="/distributor" className={`rounded-lg px-3 py-1.5 ${role === "distributor" ? "bg-white text-brand font-semibold" : "text-white/85 hover:bg-white/10"}`}>ডিস্ট্রিবিউটর</Link>
            <Link href="/fmcg" className={`rounded-lg px-3 py-1.5 ${role === "fmcg" ? "bg-white text-brand font-semibold" : "text-white/85 hover:bg-white/10"}`}>FMCG</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1500px] px-6 py-6">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        <p className="mb-6 text-muted">{subtitle}</p>
        {children}
      </main>
    </div>
  );
}
