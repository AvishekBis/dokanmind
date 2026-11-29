"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ForecastChart, Icon, ShapBars } from "@/components/ui";
import { num } from "@/lib/bn";
import { explanations, forecastSeries } from "@/lib/mock";
import { useStore } from "@/lib/store";

const DEMO_IDS = ["p2", "p1", "p3", "p7"];

type Fc = { hist: number[]; fc: { mean: number; lo: number; hi: number }[]; expl: { feature: string; impact: number }[]; model: string };

export default function ForecastPage() {
  const { products } = useStore();
  const choices = DEMO_IDS.map((id) => products.find((p) => p.id === id)!).filter((p) => !!p);
  const [pid, setPid] = useState<string | null>(null);
  const p = choices.find((x) => x.id === pid) ?? choices[0];
  const [data, setData] = useState<Fc | null>(null);

  useEffect(() => {
    if (!p) return;
    const { hist, fc } = forecastSeries(p.id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sample data is synchronous
    setData({ hist, fc, expl: explanations[p.id], model: "sample" });
  }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!p) return <p className="card text-muted">পূর্বাভাসের জন্য কোনো পণ্য পাওয়া যায়নি।</p>;
  const next7 = data ? data.fc.slice(0, 7).reduce((a, f) => a + f.mean, 0) : 0;
  const next14 = data ? data.fc.reduce((a, f) => a + f.mean, 0) : 0;
  const need = Math.max(0, Math.ceil(next14 - p.stock));
  const top = data?.expl[0];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/shop" className="text-muted"><Icon name="back" /></Link>
        <h1 className="text-xl font-bold">চাহিদার পূর্বাভাস</h1>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {choices.map((c) => (
          <button key={c.id} onClick={() => setPid(c.id)} className={`chip shrink-0 px-3 py-1.5 text-sm ${p.id === c.id ? "bg-brand text-white" : "border border-line bg-white text-ink"}`}>
            {c.name}
          </button>
        ))}
      </div>

      {!data && (
        <div className="card flex items-center gap-3"><span className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />AI পূর্বাভাস করছে…</div>
      )}

      {data && (
        <div className="space-y-4 lg:grid lg:grid-cols-5 lg:items-start lg:gap-6 lg:space-y-0">
          <div className="card lg:col-span-3">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs text-muted">আগামী ৭ দিনে বিক্রি হবে</div>
                <div className="text-2xl font-bold text-brand">~{num(Math.round(next7))} {p.unit}</div>
              </div>
              <div className="text-right text-xs text-muted">
                <span className="inline-block h-0.5 w-4 bg-brand align-middle" /> আসল বিক্রি<br />
                <span className="inline-block h-0.5 w-4 bg-accent align-middle" /> পূর্বাভাস (রঙিন অংশ = সম্ভাব্য সীমা)
              </div>
            </div>
            <ForecastChart hist={data.hist} fc={data.fc} />
          </div>

          <div className="space-y-4 lg:col-span-2">

          <div className="card border-brand/30 bg-linear-to-br from-brand-soft via-white to-accent-soft">
            <div className="text-sm font-semibold text-brand">পরামর্শ</div>
            <p className="mt-1">
              স্টকে আছে {num(p.stock)} {p.unit}, আগামী ১৪ দিনে লাগবে ~{num(Math.round(next14))}।{" "}
              {need > 0 ? <><b>{num(need)} {p.unit}</b> অর্ডার করুন{top && <>, কারণ <b>{top.feature}</b> চাহিদায় সবচেয়ে বেশি প্রভাব ফেলছে</>}।</> : "এখন অর্ডারের দরকার নেই।"}
            </p>
            {need > 0 && <Link href="/shop/order" className="btn-accent mt-3 w-full">অর্ডার এজেন্টকে দিন</Link>}
          </div>

          {data.expl.length > 0 && (
            <div className="card">
              <div className="mb-1 font-semibold">AI কেন এমন বলছে?</div>
              <p className="mb-3 text-xs text-muted">প্রতিটা কারণ আগামী ৭ দিনের পূর্বাভাস কত {p.unit} বাড়িয়েছে (+) বা কমিয়েছে (−)।</p>
              <ShapBars items={data.expl} />
            </div>
          )}

          <p className="text-center text-xs text-muted">
            প্রোটোটাইপ: নমুনা ডেটা। আসল পূর্বাভাস মডেল আর কারণ-ব্যাখ্যা বিল্ড পর্বে (১১–২০ ডিসেম্বর) তৈরি হবে।
          </p>
          </div>
        </div>
      )}
    </div>
  );
}
