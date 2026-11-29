"use client";

import Link from "next/link";
import { Icon } from "@/components/ui";
import { daysSince, taka, timeBn, toBn, typeLabel } from "@/lib/bn";
import { useStore } from "@/lib/store";

export default function ShopHome() {
  const { txns, customers, products, orders, reset } = useStore();
  // Demo day is fixed at 28 Nov 2026; entries added during the demo come later.
  const today = txns.filter((t) => t.date >= "2026-11-28");
  const sales = today.filter((t) => t.type === "sale").reduce((a, t) => a + t.amount, 0);
  const credit = today.filter((t) => t.type === "credit").reduce((a, t) => a + t.amount, 0);
  const totalDue = customers.reduce((a, c) => a + c.due, 0);
  const low = products.filter((p) => p.stock < p.reorderLevel);
  const overdue = customers.filter((c) => c.due > 0 && daysSince(c.lastPaid) >= 30);
  const ordered = orders.length > 0;

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-5 lg:gap-6 lg:space-y-0">
      <div className="space-y-4 lg:col-span-3">
      <div className="hidden lg:block">
        <h1 className="text-2xl font-bold">শুভ সকাল 👋</h1>
        <p className="text-sm text-muted">আজকের দোকানের অবস্থা এক নজরে</p>
      </div>
      {/* Smart forecast notification: morning scene from the proposal */}
      {!ordered ? (
        <div className="card border-brand/30 bg-linear-to-br from-brand-soft via-white to-accent-soft">
          <div className="flex items-center gap-2 text-sm font-semibold text-brand">
            <Icon name="spark" className="h-4 w-4" /> সকালের পূর্বাভাস
          </div>
          <p className="mt-2 leading-relaxed">
            আগামী সপ্তাহে ঈদ। গত বছর এই সময়ে <b>সেমাই আর চিনির</b> বিক্রি দ্বিগুণ হয়েছিল। <b>৩০ প্যাকেট সেমাই</b> আর <b>২৫ কেজি চিনি</b> অর্ডার করবেন?
          </p>
          <div className="mt-3 flex gap-2">
            <Link href="/shop/order" className="btn-accent flex-1">হ্যাঁ, দাম তুলনা করুন</Link>
            <Link href="/shop/forecast" className="btn-ghost">কেন?</Link>
          </div>
        </div>
      ) : (
        <div className="card border-brand/30 bg-brand-soft">
          <div className="flex items-center gap-2 font-semibold text-brand"><Icon name="check" /> অর্ডার পাঠানো হয়েছে</div>
          <p className="mt-1 text-sm">{orders[0].distributor}: {orders[0].items} ({taka(orders[0].amount)})। কাল সকালে ডেলিভারি।</p>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        <div className="card p-3">
          <div className="text-xs text-muted lg:text-sm">আজকের বিক্রি</div>
          <div className="text-lg font-bold lg:text-2xl text-brand">{taka(sales)}</div>
        </div>
        <div className="card p-3">
          <div className="text-xs text-muted lg:text-sm">আজ বাকি দিলেন</div>
          <div className="text-lg font-bold lg:text-2xl text-accent">{taka(credit)}</div>
        </div>
        <div className="card p-3">
          <div className="text-xs text-muted lg:text-sm">মোট পাওনা</div>
          <div className="text-lg font-bold lg:text-2xl">{taka(totalDue)}</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center sm:grid-cols-5 text-xs lg:gap-4 lg:text-base">
        {[
          { href: "/shop/voice", icon: "mic", label: "ভয়েস এন্ট্রি" },
          { href: "/shop/memo", icon: "receipt", label: "মেমো বানান" },
          { href: "/shop/scan", icon: "camera", label: "মেমো স্ক্যান" },
          { href: "/shop/forecast", icon: "chart", label: "পূর্বাভাস" },
          { href: "/shop/order", icon: "truck", label: "অর্ডার" },
        ].map((a) => (
          <Link key={a.href} href={a.href} className="card flex flex-col items-center gap-1.5 p-3 font-medium transition hover:-translate-y-0.5 hover:border-brand/50 lg:gap-3 lg:py-8">
            <span className="rounded-2xl bg-linear-to-br from-brand-soft to-accent-soft p-2.5 text-brand lg:p-4"><Icon name={a.icon} className="h-5 w-5 lg:h-8 lg:w-8" /></span>
            {a.label}
          </Link>
        ))}
      </div>

      </div>
      <div className="space-y-4 lg:col-span-2">
      {(low.length > 0 || overdue.length > 0) && (
        <div className="card space-y-2">
          <div className="flex items-center gap-2 font-semibold"><Icon name="bell" className="h-4 w-4 text-accent" /> সতর্কতা</div>
          {low.length > 0 && (
            <Link href="/shop/stock" className="flex items-center justify-between rounded-lg bg-paper px-3 py-2 text-sm">
              <span>{toBn(low.length)}টি পণ্যের স্টক কম: {low.slice(0, 3).map((p) => p.name).join(", ")}</span>
              <Icon name="arrow" className="h-4 w-4 text-muted" />
            </Link>
          )}
          {overdue.length > 0 && (
            <Link href="/shop/khata" className="flex items-center justify-between rounded-lg bg-paper px-3 py-2 text-sm">
              <span>{toBn(overdue.length)} জনের বাকি ৩০ দিনের বেশি পুরনো</span>
              <Icon name="arrow" className="h-4 w-4 text-muted" />
            </Link>
          )}
        </div>
      )}

      <div className="card">
        <div className="mb-2 font-semibold">আজকের এন্ট্রি</div>
        <ul className="divide-y divide-line">
          {txns.slice(0, 7).map((t) => (
            <li key={t.id} className="flex items-center justify-between py-2 text-sm">
              <div>
                <div>{t.note}</div>
                <div className="text-xs text-muted">
                  {timeBn(t.date)} · {typeLabel[t.type]} ·{" "}
                  {t.source === "voice" ? "🎙 ভয়েস" : t.source === "ocr" ? "📷 মেমো" : t.source === "agent" ? "🤖 এজেন্ট" : "হাতে"}
                </div>
              </div>
              <span className={`font-semibold ${t.type === "credit" ? "text-accent" : t.type === "stock" ? "text-muted" : "text-brand"}`}>{taka(t.amount)}</span>
            </li>
          ))}
        </ul>
      </div>

      <button onClick={reset} className="w-full text-center text-xs text-muted underline">ডেমো ডেটা রিসেট করুন</button>
      </div>
    </div>
  );
}
