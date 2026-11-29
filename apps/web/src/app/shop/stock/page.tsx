"use client";

import Link from "next/link";
import { Icon } from "@/components/ui";
import { daysSince, num, taka, toBn } from "@/lib/bn";
import { useStore } from "@/lib/store";

export default function StockPage() {
  const { products } = useStore();
  const value = products.reduce((a, p) => a + p.stock * p.buyPrice, 0);
  const expiring = products.filter((p) => p.expiry && -daysSince(p.expiry) <= 14);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">স্টক</h1>
          <p className="text-sm text-muted">মোট মূল্য {taka(value)}</p>
        </div>
        <Link href="/shop/scan" className="btn-primary text-sm"><Icon name="camera" className="h-4 w-4" /> মেমো স্ক্যান</Link>
      </div>

      {expiring.length > 0 && (
        <div className="card border-accent/40 bg-accent-soft text-sm">
          <div className="mb-1 flex items-center gap-2 font-semibold text-accent"><Icon name="alert" className="h-4 w-4" /> মেয়াদ শেষ হচ্ছে</div>
          {expiring.map((p) => (
            <div key={p.id}>{p.name}: {toBn(-daysSince(p.expiry!))} দিন বাকি ({num(p.stock)} {p.unit}). ছাড় দিয়ে আগে বিক্রি করুন।</div>
          ))}
        </div>
      )}

      <ul className="grid gap-2 lg:grid-cols-2 lg:gap-3">
        {products.map((p) => {
          const pct = Math.min(100, (p.stock / (p.reorderLevel * 2)) * 100);
          const low = p.stock < p.reorderLevel;
          return (
            <li key={p.id} className="card p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-muted">কেনা {taka(p.buyPrice)} · বেচা {taka(p.sellPrice)}</div>
                </div>
                <div className="text-right">
                  <div className={`font-bold ${low ? "text-accent" : ""}`}>{num(p.stock)} {p.unit}</div>
                  {low && <span className="chip bg-accent-soft text-accent">কম</span>}
                </div>
              </div>
              <div className="mt-2 h-1.5 rounded bg-paper">
                <div className={`h-full rounded ${low ? "bg-accent" : "bg-brand"}`} style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
