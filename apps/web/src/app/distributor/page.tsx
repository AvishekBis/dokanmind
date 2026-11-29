"use client";

import { useState } from "react";
import { PortalShell } from "@/components/portal-shell";
import { Icon, Stat } from "@/components/ui";
import { num, taka, toBn } from "@/lib/bn";
import { areaDemand, distributorOrders, routeStops } from "@/lib/mock";
import { useStore } from "@/lib/store";

type Status = "new" | "confirmed" | "delivered";
type Row = { id: string; shop: string; area: string; items: string; amount: number; status: Status; time: string; viaAgent: boolean; live?: boolean };
const statusLabel: Record<Status, string> = { new: "নতুন", confirmed: "কনফার্ম", delivered: "ডেলিভার্ড" };
const statusCls: Record<Status, string> = { new: "bg-accent-soft text-accent", confirmed: "bg-brand-soft text-brand", delivered: "bg-paper text-muted" };

export default function DistributorPage() {
  const { orders: shopOrders } = useStore();
  const me = { name: "আল-আমিন ট্রেডার্স", area: "মিরপুর", shops: 142 };
  const demand = areaDemand;
  const [local, setLocal] = useState<Record<string, Status>>({});
  const advance = (id: string, next: Status) => setLocal((s) => ({ ...s, [id]: next }));

  const demoLive: Row[] = shopOrders
    .filter((o) => o.distributor === "আল-আমিন ট্রেডার্স")
    .map((o) => ({ id: o.id, shop: "রহিম স্টোর", area: "মিরপুর-১০", items: o.items, amount: o.amount, status: "new", time: "এইমাত্র", viaAgent: true, live: true }));
  const all: Row[] = [...demoLive, ...distributorOrders.map((o) => ({ ...o, status: o.status as Status }))].map((o) => ({ ...o, status: local[o.id] ?? o.status }));
  const pending = all.filter((o) => o.status === "new");
  const maxD = Math.max(1, ...demand.map((a) => a.nextWeek));
  const growth = demand.length ? Math.round((demand.reduce((a, d) => a + d.nextWeek, 0) / Math.max(1, demand.reduce((a, d) => a + d.thisWeek, 0)) - 1) * 100) : 0;
  const stops = routeStops;

  return (
    <PortalShell role="distributor" title={me.name} subtitle={`ডিস্ট্রিবিউটর পোর্টাল · ${me.area} রুট · ${toBn(me.shops)}টি দোকান যুক্ত`}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="নতুন অর্ডার" value={toBn(pending.length)} tone="accent" />
        <Stat label="মোট অর্ডার মূল্য" value={taka(all.reduce((a, o) => a + o.amount, 0))} />
        <Stat label="এজেন্টের মাধ্যমে অর্ডার" value={`${toBn(all.length ? Math.round((all.filter((o) => o.viaAgent).length / all.length) * 100) : 0)}%`} sub="দোকানদার অনুমোদিত" tone="ink" />
        <Stat label="আগামী সপ্তাহে চাহিদা" value={`${growth >= 0 ? "+" : "−"}${toBn(Math.abs(growth))}%`} sub="নিচের পণ্যগুলোতে" tone="accent" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="card lg:col-span-3">
          <h2 className="mb-3 font-semibold">অর্ডার ইনবক্স</h2>
          {all.length === 0 && <p className="text-sm text-muted">এখনো কোনো অর্ডার আসেনি। দোকানদার অনুমোদন দিলে এখানে দেখা যাবে।</p>}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted">
                <tr><th className="py-2">দোকান</th><th>পণ্য</th><th>মূল্য</th><th>অবস্থা</th><th /></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {all.map((o) => (
                  <tr key={o.id} className={o.live ? "bg-accent-soft/40" : ""}>
                    <td className="py-2.5">
                      <div className="font-medium">{o.shop}</div>
                      <div className="text-xs text-muted">{o.area} · {o.time}{o.viaAgent && " · 🤖"}</div>
                    </td>
                    <td className="max-w-64">{o.items}</td>
                    <td className="font-semibold">{taka(o.amount)}</td>
                    <td><span className={`chip ${statusCls[o.status]}`}>{statusLabel[o.status]}</span></td>
                    <td className="text-right">
                      {o.status === "new" && <button onClick={() => advance(o.id, "confirmed")} className="btn-primary px-3 py-1 text-xs">কনফার্ম</button>}
                      {o.status === "confirmed" && <button onClick={() => advance(o.id, "delivered")} className="btn-ghost px-3 py-1 text-xs">ডেলিভার্ড</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-6 lg:col-span-2">
          <section className="card">
            <h2 className="font-semibold">আগাম চাহিদা (আপনার এলাকার সব দোকান)</h2>
            <p className="mb-3 text-xs text-muted">দোকানগুলোর পূর্বাভাস যোগ করে। এখনই মাল প্রস্তুত রাখুন।</p>
            <div className="space-y-3">
              {demand.map((a) => (
                <div key={a.product} className="text-sm">
                  <div className="flex justify-between"><span>{a.product}</span><span className="text-muted">এই সপ্তাহ {num(a.thisWeek)} → আগামী <b className="text-accent">{num(a.nextWeek)}</b></span></div>
                  <div className="mt-1 flex h-2 gap-0.5">
                    <div className="rounded-l bg-brand" style={{ width: `${(Math.min(a.thisWeek, a.nextWeek) / maxD) * 100}%` }} />
                    {a.nextWeek > a.thisWeek && <div className="rounded-r bg-accent/60" style={{ width: `${((a.nextWeek - a.thisWeek) / maxD) * 100}%` }} />}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2 className="mb-3 flex items-center gap-2 font-semibold"><Icon name="map" className="h-4 w-4" /> ডেলিভারি তালিকা</h2>
            {stops.length === 0 && <p className="text-sm text-muted">কনফার্ম করা অর্ডার নেই।</p>}
            <ol className="relative space-y-3 border-l-2 border-brand/30 pl-4 text-sm">
              {stops.map((s, i) => (
                <li key={s.shop + i} className="relative">
                  <span className="absolute -left-[23px] flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[9px] text-white">{toBn(i + 1)}</span>
                  <div className="flex justify-between"><span>{s.shop} <span className="text-muted">· {s.area}</span></span><span className="text-muted">{s.eta}</span></div>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-muted">ক্রম ঠিক করা হয়েছে দূরত্ব আর জরুরি অর্ডার দেখে · মোট ~১২ কিমি</p>
          </section>
        </div>
      </div>
    </PortalShell>
  );
}
