"use client";

import { PortalShell } from "@/components/portal-shell";
import { CompareChart, Icon, Stat } from "@/components/ui";
import { num, taka, toBn } from "@/lib/bn";
import { fmcgAreas, fmcgHeat, fmcgProducts, promoImpact, stockouts as demoStockouts } from "@/lib/mock";

function heatColor(t: number) {
  const l = 94 - Math.max(0, Math.min(1, t)) * 60;
  return `hsl(258 70% ${l}%)`;
}

type Heat = { areas: string[]; products: string[]; cells: number[][] };
type Stockout = { area: string; product: string; shops: number; lostSales: number };
type Fc = { p: string; v: number; why: string };

const DEMO_FC: Fc[] = [
  { p: "সেমাই", v: 142, why: "ঈদ" },
  { p: "চিনি", v: 88, why: "ঈদ + মাসের শুরু" },
  { p: "গুঁড়া দুধ", v: 21, why: "শীত" },
  { p: "সয়াবিন তেল", v: 9, why: "স্বাভাবিক" },
  { p: "সাবান", v: -4, why: "দাম বৃদ্ধি" },
];

// Round 1 prototype: sample data only.
export default function FmcgPage() {
  const heat: Heat = { areas: fmcgAreas, products: fmcgProducts, cells: fmcgHeat };
  const so: Stockout[] = demoStockouts;
  const fc: Fc[] = DEMO_FC;
  const shops = 2380;

  const before = promoImpact.series.slice(0, promoImpact.start);
  const after = promoImpact.series.slice(promoImpact.start);
  const cBefore = promoImpact.control.slice(0, promoImpact.start);
  const cAfter = promoImpact.control.slice(promoImpact.start);
  const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  const lift = avg(after) / avg(before) - 1 - (avg(cAfter) / avg(cBefore) - 1);
  const maxFc = Math.max(1, ...fc.map((r) => Math.abs(r.v)));

  return (
    <PortalShell role="fmcg" title="মাঠের বিক্রির ড্যাশবোর্ড" subtitle={`ঢাকা · ${num(shops)}টি দোকানের সমষ্টিগত ডেটা · কোনো একক দোকান বা কাস্টমার শনাক্তযোগ্য নয়`}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="যুক্ত দোকান" value={num(shops)} />
        <Stat label="এলাকা" value={toBn(heat.areas.length)} />
        <Stat label="সবচেয়ে বেশি চাহিদা বৃদ্ধি" value={fc[0] ? `${fc[0].p} +${toBn(fc[0].v)}%` : "—"} sub="আগামী ১৪ দিন" tone="accent" />
        <Stat label="স্টক-আউটে হারানো বিক্রি" value={taka(so.reduce((a, s) => a + s.lostSales, 0))} sub="আনুমানিক, এই সপ্তাহে" tone="accent" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="font-semibold">এলাকা × পণ্য বিক্রির হিটম্যাপ</h2>
          <p className="mb-3 text-xs text-muted">প্রতি দোকানে গত ৭ দিনের গড় বিক্রি (ইউনিট); রং প্রতিটা পণ্যের মধ্যে এলাকা তুলনা করে</p>
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-1 text-sm">
              <thead>
                <tr><th />{heat.products.map((p) => <th key={p} className="text-xs font-medium text-muted">{p}</th>)}</tr>
              </thead>
              <tbody>
                {heat.areas.map((a, i) => (
                  <tr key={a}>
                    <td className="whitespace-nowrap pr-2 text-xs">{a}</td>
                    {heat.cells[i].map((v, j) => {
                      const t = (v - 25) / 75;
                      return (
                        <td key={j} className="rounded-md py-2 text-center text-xs font-medium" style={{ background: heatColor(t), color: t > 0.6 ? "white" : "#221c3a" }} title={`${a} · ${heat.products[j]}: ${v}`}>
                          {toBn(v)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h2 className="font-semibold">অফারের প্রভাব: {promoImpact.name}</h2>
          <p className="mb-2 text-xs text-muted">
            অফার চলা এলাকা বনাম অফার ছাড়া এলাকা। মৌসুমী বৃদ্ধি বাদ দিয়ে আসল প্রভাব মাপা হয়।
          </p>
          <CompareChart a={promoImpact.series} b={promoImpact.control} markAt={promoImpact.start} labels={["অফার চলা এলাকা", "কন্ট্রোল এলাকা"]} />
          <p className="mt-2 rounded-lg bg-brand-soft px-3 py-2 text-sm">
            ঈদের কারণে দুই এলাকাতেই বিক্রি বেড়েছে। কিন্তু অফার আলাদাভাবে আরও <b>{toBn(Math.round(lift * 100))}%</b> বিক্রি বাড়িয়েছে।
          </p>
        </section>

        <section className="card">
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><Icon name="alert" className="h-4 w-4 text-accent" /> স্টক-আউট সতর্কতা</h2>
          {so.length === 0 && <p className="text-sm text-muted">এখন কোনো এলাকায় স্টক-আউট নেই।</p>}
          <ul className="divide-y divide-line text-sm">
            {so.map((s) => (
              <li key={s.area + s.product} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="font-medium">{s.area} · {s.product}</div>
                  <div className="text-xs text-muted">{toBn(s.shops)}টি দোকানে শেষ</div>
                </div>
                <span className="font-semibold text-accent">−{taka(s.lostSales)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2 className="font-semibold">আঞ্চলিক চাহিদার পূর্বাভাস (আগামী ১৪ দিন)</h2>
          <p className="mb-3 text-xs text-muted">গত ১৪ দিনের তুলনায় পরিবর্তন; কারণ মডেলের ব্যাখ্যা থেকে</p>
          <div className="space-y-2 text-sm">
            {fc.map((r) => (
              <div key={r.p} className="flex items-center gap-3">
                <span className="w-20">{r.p}</span>
                <div className="relative h-3 flex-1 rounded bg-paper">
                  <div className={`absolute h-full rounded ${r.v >= 0 ? "bg-brand" : "bg-accent"}`} style={{ width: `${(Math.abs(r.v) / maxFc) * 100}%` }} />
                </div>
                <span className={`w-14 text-right font-semibold ${r.v >= 0 ? "text-brand" : "text-accent"}`}>{r.v >= 0 ? "+" : "−"}{toBn(Math.abs(r.v))}%</span>
                <span className="hidden w-36 text-xs text-muted sm:inline">{r.why}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
