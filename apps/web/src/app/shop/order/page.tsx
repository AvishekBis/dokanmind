"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui";
import { num, taka, toBn } from "@/lib/bn";
import { distributors } from "@/lib/mock";
import { useStore } from "@/lib/store";

type Quote = { distributor: string; total: number; offers: string[]; deliveryDays: number };
type Item = { name: string; unit?: string; qty: number; reason?: string };
type Plan = { steps: string[]; quotes: Quote[]; items: Item[]; orderId: string | null; best: string | null };

const DEMO_ITEMS = [
  { productId: "p2", qty: 30 },
  { productId: "p1", qty: 25 },
];
const DEMO_STEPS = ["পূর্বাভাস দেখছি", "বর্তমান স্টক মিলাচ্ছি", "৩ জন ডিস্ট্রিবিউটরের দাম তুলনা করছি", "অর্ডার ড্রাফট তৈরি"];

export default function OrderPage() {
  const { products, placeOrder, orders } = useStore();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [shown, setShown] = useState(0);
  const [done, setDone] = useState(orders.length > 0);
  const [err, setErr] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const quotes = distributors
      .map((d) => ({ distributor: d.name, total: DEMO_ITEMS.reduce((a, i) => a + i.qty * (d.prices[i.productId] ?? 999), 0), offers: d.offer ? [d.offer] : [], deliveryDays: d.deliveryDays }))
      .sort((a, b) => a.total - b.total);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- demo plan is synchronous
    setPlan({
      steps: DEMO_STEPS, quotes, best: quotes[0].distributor, orderId: null,
      items: DEMO_ITEMS.map((i) => ({ name: products.find((p) => p.id === i.productId)!.name, qty: i.qty })),
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Reveal the agent's steps one by one.
  useEffect(() => {
    if (!plan || shown >= plan.steps.length) return;
    const t = setTimeout(() => setShown((s) => s + 1), 550);
    return () => clearTimeout(t);
  }, [plan, shown]);

  async function approve() {
    if (!plan) return;
    const best = plan.quotes[0];
    setSending(true);
    try {
      placeOrder(best.distributor, plan.items.map((i) => `${i.name} ×${toBn(i.qty)}`).join(", "), best.total);
      setDone(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  const ready = plan && shown >= plan.steps.length;
  const best = plan?.quotes[0];

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/shop" className="text-muted"><Icon name="back" /></Link>
        <h1 className="text-xl font-bold">অটো-অর্ডার এজেন্ট</h1>
      </div>

      {err && <p className="rounded-lg bg-accent-soft p-3 text-sm text-accent">{err}</p>}

      <div className="card space-y-2">
        {!plan && !err && (
          <div className="flex items-center gap-2 text-sm"><span className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" /> এজেন্ট পূর্বাভাস, স্টক আর দাম দেখছে…</div>
        )}
        {plan?.steps.map((s, i) => (
          <div key={s} className={`flex items-center gap-2 text-sm ${i < shown ? "text-brand" : i === shown ? "text-ink" : "text-muted/50"}`}>
            {i < shown ? <Icon name="check" className="h-4 w-4" /> : i === shown ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" /> : <span className="h-4 w-4 rounded-full border border-line" />}
            {s}
          </div>
        ))}
      </div>

      {ready && plan.items.length === 0 && <div className="card text-sm">এখন কিছু অর্ডার করার দরকার নেই। সব পণ্যের স্টক যথেষ্ট।</div>}

      {ready && plan.items.length > 0 && best && (
        <>
          <div className="card">
            <div className="mb-2 font-semibold">কী অর্ডার হবে, আর কেন</div>
            <ul className="space-y-1.5 text-sm">
              {plan.items.map((i) => (
                <li key={i.name}>
                  <div className="flex justify-between"><span className="font-medium">{i.name}</span><span>{num(i.qty)} {i.unit ?? ""}</span></div>
                  {i.reason && <div className="text-xs text-muted">{i.reason}</div>}
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <div className="mb-2 font-semibold">দাম তুলনা</div>
            <ul className="space-y-2">
              {plan.quotes.map((q, i) => (
                <li key={q.distributor} className={`rounded-xl border p-3 ${i === 0 ? "border-brand bg-brand-soft" : "border-line"}`}>
                  <div className="flex justify-between"><span className="font-medium">{q.distributor}</span><span className="font-bold">{taka(q.total)}</span></div>
                  <div className="text-xs text-muted">ডেলিভারি {toBn(q.deliveryDays)} দিনে</div>
                  {q.offers.map((o) => <div key={o} className="mt-1 text-xs text-accent">🎁 {o}</div>)}
                  {i === 0 && <span className="chip mt-1 bg-brand text-white">সেরা পছন্দ{plan.quotes[1] && plan.quotes[1].total > q.total ? ` · ${taka(plan.quotes[1].total - q.total)} সাশ্রয়` : ""}</span>}
                </li>
              ))}
            </ul>
          </div>

          {done ? (
            <div className="card flex items-center gap-2 border-brand/30 bg-brand-soft text-brand">
              <Icon name="check" /> অর্ডার {best.distributor}-কে পাঠানো হয়েছে। তাদের পোর্টালে দেখা যাচ্ছে।
            </div>
          ) : (
            <div className="card border-accent/40">
              <p className="text-sm">আপনার অনুমোদন ছাড়া এজেন্ট কোনো অর্ডার পাঠায় না।</p>
              <button disabled={sending} onClick={approve} className="btn-accent mt-3 w-full">
                {sending ? "পাঠানো হচ্ছে…" : `অনুমোদন দিন — ${best.distributor}-কে ${taka(best.total)} অর্ডার পাঠান`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
