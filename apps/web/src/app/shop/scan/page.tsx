"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui";
import { taka, toBn } from "@/lib/bn";
import { useStore } from "@/lib/store";

// Round 1 prototype: a fixed sample result. Reading the photo (OCR) is built in the build phase.
const OCR_RESULT = [
  { productId: "p2", read: "Semai 30 37", qty: 30, price: 37, conf: 0.99 },
  { productId: "p1", read: "Sugar 25 116", qty: 25, price: 116, conf: 0.93 },
  { productId: "p7", read: "Milk Powder 6 405", qty: 6, price: 405, conf: 0.9 },
];

const SAMPLE = "/sample-memo-en.png"; // printed English memo, like most distributor invoices

export default function ScanPage() {
  const { products, addStock } = useStore();
  const [img, setImg] = useState<string | null>(null);
  const [stage, setStage] = useState<"idle" | "reading" | "review" | "done">("idle");
  const [rows, setRows] = useState(OCR_RESULT);

  const [err, setErr] = useState<string | null>(null);

  async function onFile(f?: File) {
    setErr(null);
    setImg(f ? URL.createObjectURL(f) : SAMPLE);
    setStage("reading");
    setTimeout(() => setStage("review"), 1400);
  }

  const total = rows.reduce((a, r) => a + r.qty * r.price, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/shop/stock" className="text-muted"><Icon name="back" /></Link>
        <h1 className="text-xl font-bold">মেমো থেকে স্টক এন্ট্রি</h1>
      </div>

      {stage === "idle" && (
        <>
          <div className="card bg-linear-to-br from-brand-soft via-white to-accent-soft">
            <p className="font-semibold">এটা কী করে?</p>
            <p className="mt-1 text-sm text-muted">
              ডিস্ট্রিবিউটর মাল দিয়ে যে কাগজের মেমো (চালান) দেয়, তার ছবি থেকে AI পড়ে নেয় কোন পণ্য কত পিস, কত দামে এসেছে।
              আপনি মিলিয়ে “স্টকে যোগ করুন” চাপলে স্টক আর খাতা নিজে থেকে আপডেট হয়। হাতে লিখতে হয় না।
            </p>
            <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
              {["মেমোর ছবি তুলুন", "AI যা পড়ল মিলিয়ে নিন (কমলা = নিশ্চিত নয়)", "স্টকে যোগ করুন"].map((t, i) => (
                <li key={t} className="flex items-center gap-2 rounded-xl bg-white/80 p-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{toBn(i + 1)}</span>{t}
                </li>
              ))}
            </ol>
          </div>
          <label className="card flex cursor-pointer flex-col items-center gap-2 border-2 border-dashed py-10 text-center hover:border-brand">
            <span className="rounded-full bg-brand-soft p-4 text-brand"><Icon name="camera" className="h-8 w-8" /></span>
            <span className="font-semibold">মেমোর ছবি তুলুন</span>
            <span className="text-xs text-muted">ছাপানো মেমো বা চালান, ইংরেজি বা বাংলা</span>
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <button onClick={() => onFile()} className="btn-ghost w-full">ছবি ছাড়া নমুনা মেমো দিয়ে দেখুন</button>
        </>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
      {img && stage !== "idle" && <img src={img} alt="মেমোর ছবি" className="max-h-80 w-full rounded-xl border border-line bg-white object-contain" />}

      {err && <p className="rounded-lg bg-accent-soft p-3 text-sm text-accent">{err}</p>}

      {stage === "reading" && (
        <div className="card flex items-center gap-3">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          মেমো পড়া হচ্ছে…
        </div>
      )}

      {stage === "review" && (
        <div className="card space-y-3">
          <div className="font-semibold">AI মেমো থেকে {toBn(rows.length)}টি পণ্য পড়েছে</div>
          <div className="text-sm text-muted">ছবির সাথে মিলিয়ে নিন। সংখ্যা ভুল থাকলে ঘরে লিখে ঠিক করুন, তারপর নিচের বাটন চাপুন।</div>
          {rows.map((r, i) => {
            const p = products.find((x) => x.id === r.productId) ?? { name: r.read, unit: "" };
            return (
              <div key={r.productId} className={`rounded-xl border p-3 ${r.conf < 0.8 ? "border-accent bg-accent-soft/50" : "border-line"}`}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{p.name}</span>
                  <span className={`text-xs ${r.conf < 0.8 ? "text-accent" : "text-muted"}`}>
                    {r.conf < 0.8 ? "⚠ নিশ্চিত নই " : ""}{toBn(Math.round(r.conf * 100))}%
                  </span>
                </div>
                <div className="text-xs text-muted">মেমোতে লেখা: “{r.read}”</div>
                <div className="mt-2 flex gap-2 text-sm">
                  <label className="flex items-center gap-1">পরিমাণ
                    <input type="number" value={r.qty} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, qty: +e.target.value } : x)))} className="w-16 rounded border border-line px-2 py-1" />
                  </label>
                  <label className="flex items-center gap-1">দাম
                    <input type="number" value={r.price} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, price: +e.target.value } : x)))} className="w-20 rounded border border-line px-2 py-1" />
                  </label>
                </div>
              </div>
            );
          })}
          <div className="flex justify-between font-semibold"><span>মোট</span><span>{taka(total)}</span></div>
          <button onClick={async () => { try { await addStock(rows, "ocr"); setStage("done"); } catch (e) { setErr((e as Error).message); } }} className="btn-primary w-full"><Icon name="check" /> স্টকে যোগ করুন</button>
        </div>
      )}

      {stage === "done" && (
        <div className="card space-y-3 border-brand/30 bg-brand-soft text-center">
          <div className="text-brand"><Icon name="check" className="mx-auto h-10 w-10" /></div>
          <div className="font-semibold">{toBn(rows.length)}টি পণ্য স্টকে যোগ হয়েছে</div>
          <p className="text-sm text-muted">স্টকের পরিমাণ বেড়েছে, আর হোম পেজের “আজকের এন্ট্রি”-তে 📷 মেমো হিসেবে লেখা হয়েছে।</p>
          <Link href="/shop/stock" className="btn-primary">স্টক দেখুন</Link>
        </div>
      )}
    </div>
  );
}
