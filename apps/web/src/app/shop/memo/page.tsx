"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui";
import { taka, toBn } from "@/lib/bn";
import { useStore, type Memo } from "@/lib/store";

type Row = { productId: string; qty: string; price: string };
const blank = (): Row => ({ productId: "", qty: "1", price: "" });
const dateBn = (iso: string) => new Date(iso).toLocaleString("bn-BD", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

// The printable memo. Same markup for the live preview and for a saved memo.
function MemoSheet({ shop, area, number, at, customer, lines, total, paid }: {
  shop: string; area: string; number?: number; at: string; customer?: string;
  lines: { name: string; unit: string; qty: number; price: number }[]; total: number; paid: "CASH" | "CREDIT";
}) {
  return (
    <div id="memo-sheet" className="rounded-2xl border-2 border-dashed border-brand/30 bg-white p-6 text-ink">
      <div className="flex items-start justify-between border-b-2 border-ink/80 pb-3">
        <div>
          <div className="text-2xl font-bold">{shop}</div>
          <div className="text-sm text-muted">{area}</div>
        </div>
        <div className="text-right text-sm">
          <div className="font-semibold">ক্যাশ মেমো {number ? `#${toBn(number)}` : "(খসড়া)"}</div>
          <div className="text-muted">{at ? dateBn(at) : ""}</div>
        </div>
      </div>
      <div className="mt-3 flex justify-between text-sm">
        <span>ক্রেতা: <b>{customer || "নগদ ক্রেতা"}</b></span>
        <span className={`chip ${paid === "CREDIT" ? "bg-accent-soft text-accent" : "bg-brand-soft text-brand"}`}>{paid === "CREDIT" ? "বাকি" : "নগদ পরিশোধ"}</span>
      </div>
      <table className="mt-3 w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-muted">
            <th className="py-1.5">পণ্য</th><th className="text-right">পরিমাণ</th><th className="text-right">দর</th><th className="text-right">মোট</th>
          </tr>
        </thead>
        <tbody>
          {lines.length === 0 && <tr><td colSpan={4} className="py-4 text-center text-muted">এখনো কোনো পণ্য যোগ হয়নি</td></tr>}
          {lines.map((l, i) => (
            <tr key={i} className="border-b border-line/60">
              <td className="py-1.5">{l.name}</td>
              <td className="text-right">{toBn(l.qty)} {l.unit}</td>
              <td className="text-right">{taka(l.price)}</td>
              <td className="text-right font-medium">{taka(l.qty * l.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex justify-between border-t-2 border-ink/80 pt-2 text-lg font-bold">
        <span>সর্বমোট</span><span>{taka(total)}</span>
      </div>
      <div className="mt-6 flex justify-between text-xs text-muted">
        <span>ধন্যবাদ, আবার আসবেন</span><span>DokanMind দিয়ে তৈরি</span>
      </div>
    </div>
  );
}

export default function MemoPage() {
  const { products, customers, memos, shopName, area, createMemo } = useStore();
  const [customerId, setCustomerId] = useState("");
  const [walkIn, setWalkIn] = useState("");
  const [paid, setPaid] = useState<"CASH" | "CREDIT">("CASH");
  const [rows, setRows] = useState<Row[]>([blank()]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState<Memo | null>(null);
  // Set after mount: the page is pre-rendered, and a render-time clock would differ from the browser's.
  const [nowIso, setNowIso] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client clock for the preview
    setNowIso(new Date().toISOString());
  }, [saved]);

  const setRow = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const pick = (i: number, productId: string) => {
    const p = products.find((x) => x.id === productId);
    setRow(i, { productId, price: p ? String(p.sellPrice) : "" });
  };
  const lines = rows
    .map((r) => ({ r, p: products.find((x) => x.id === r.productId) }))
    .filter(({ r, p }) => p && +r.qty > 0)
    .map(({ r, p }) => ({ productId: p!.id, name: p!.name, unit: p!.unit, qty: +r.qty, price: +r.price || 0, stock: p!.stock }));
  const total = lines.reduce((a, l) => a + l.qty * l.price, 0);
  const cust = customers.find((c) => c.id === customerId);
  const short = lines.find((l) => l.qty > l.stock);

  async function save() {
    setErr(null);
    if (!lines.length) return setErr("অন্তত একটা পণ্য আর পরিমাণ দিন।");
    if (paid === "CREDIT" && !cust) return setErr("বাকির মেমোর জন্য খাতার একজন কাস্টমার বাছাই করুন।");
    if (short) return setErr(`${short.name}: স্টকে আছে মাত্র ${toBn(short.stock)} ${short.unit}।`);
    setBusy(true);
    try {
      const m = await createMemo({ customerId: cust?.id, customerName: cust ? undefined : walkIn || undefined, paid, items: lines.map(({ productId, qty, price }) => ({ productId, qty, price })) });
      setSaved(m);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function fresh() {
    setSaved(null);
    setRows([blank()]);
    setCustomerId("");
    setWalkIn("");
    setPaid("CASH");
  }

  const shareText = (m: Memo) =>
    `${shopName} · ক্যাশ মেমো #${m.number}\n` + m.items.map((i) => `${i.name} ${i.qty} ${i.unit} × ${i.price} = ${i.qty * i.price}`).join("\n") + `\nসর্বমোট: ${m.total} টাকা${m.paid === "CREDIT" ? " (বাকি)" : ""}\nধন্যবাদ।`;
  const phone = saved?.customerId ? customers.find((c) => c.id === saved.customerId)?.phone ?? "" : "";

  if (saved)
    return (
      <div className="space-y-4">
        <div className="card flex flex-wrap items-center gap-3 border-brand/30 bg-brand-soft print:hidden">
          <Icon name="check" className="h-6 w-6 text-brand" />
          <div className="flex-1">
            <div className="font-semibold text-brand">মেমো #{toBn(saved.number)} সেভ হয়েছে</div>
            <div className="text-sm text-muted">
              বিক্রি খাতায় উঠেছে, স্টক থেকে কমেছে{saved.paid === "CREDIT" ? `, আর ${saved.customerName}-এর বাকিতে ${taka(saved.total)} যোগ হয়েছে` : ""}।
            </div>
          </div>
          <button onClick={() => window.print()} className="btn-primary">প্রিন্ট / PDF</button>
          <a href={`https://wa.me/${phone.replace(/\D/g, "").replace(/^0/, "880")}?text=${encodeURIComponent(shareText(saved))}`} target="_blank" rel="noreferrer" className="btn-ghost">WhatsApp-এ পাঠান</a>
          <button onClick={fresh} className="btn-ghost">নতুন মেমো</button>
        </div>
        <div className="mx-auto max-w-2xl">
          <MemoSheet shop={shopName} area={area} number={saved.number} at={saved.at} customer={saved.customerName} lines={saved.items} total={saved.total} paid={saved.paid} />
        </div>
      </div>
    );

  return (
    <div className="space-y-5">
      <div className="print:hidden">
        <h1 className="text-2xl font-bold">মেমো বানান</h1>
        <p className="text-muted">ক্রেতার জন্য ক্যাশ মেমো। সেভ করলে বিক্রি খাতায় ওঠে, স্টক কমে, বাকি হলে কাস্টমারের হিসাবে যোগ হয়। প্রিন্ট বা WhatsApp-এ পাঠানো যায়।</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card space-y-4 print:hidden">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              <span className="text-muted">ক্রেতা</span>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2">
                <option value="">নগদ ক্রেতা (খাতায় নেই)</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            {!customerId ? (
              <label className="text-sm">
                <span className="text-muted">নাম (ইচ্ছা হলে)</span>
                <input value={walkIn} onChange={(e) => setWalkIn(e.target.value)} placeholder="যেমন: মিজান সাহেব" className="mt-1 w-full rounded-lg border border-line px-3 py-2" />
              </label>
            ) : (
              <div className="text-sm">
                <span className="text-muted">বর্তমান বাকি</span>
                <div className="mt-1 py-2 font-semibold text-accent">{taka(cust?.due ?? 0)}</div>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            {(["CASH", "CREDIT"] as const).map((k) => (
              <button key={k} onClick={() => setPaid(k)} className={`flex-1 rounded-xl border px-3 py-2 font-medium ${paid === k ? "border-brand bg-brand text-white" : "border-line bg-white"}`}>
                {k === "CASH" ? "নগদ পরিশোধ" : "বাকিতে"}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-[1fr_5rem_6rem_2rem] gap-2 text-xs text-muted"><span>পণ্য</span><span>পরিমাণ</span><span>দর (৳)</span><span /></div>
            {rows.map((r, i) => {
              const p = products.find((x) => x.id === r.productId);
              return (
                <div key={i}>
                  <div className="grid grid-cols-[1fr_5rem_6rem_2rem] items-center gap-2">
                    <select value={r.productId} onChange={(e) => pick(i, e.target.value)} className="min-w-0 rounded-lg border border-line bg-white px-2 py-2">
                      <option value="">পণ্য বাছুন…</option>
                      {products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                    </select>
                    <input value={r.qty} onChange={(e) => setRow(i, { qty: e.target.value.replace(/[^0-9.]/g, "") })} inputMode="decimal" className="rounded-lg border border-line px-2 py-2" />
                    <input value={r.price} onChange={(e) => setRow(i, { price: e.target.value.replace(/[^0-9.]/g, "") })} inputMode="decimal" className="rounded-lg border border-line px-2 py-2" />
                    <button onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((_, j) => j !== i) : [blank()]))} className="rounded-lg p-1.5 text-muted hover:bg-accent-soft hover:text-accent" aria-label="সারি মুছুন"><Icon name="x" className="h-4 w-4" /></button>
                  </div>
                  {p && <div className={`mt-0.5 text-xs ${+r.qty > p.stock ? "text-accent" : "text-muted"}`}>স্টকে আছে {toBn(p.stock)} {p.unit}</div>}
                </div>
              );
            })}
            <button onClick={() => setRows((rs) => [...rs, blank()])} className="btn-ghost w-full py-2 text-sm">+ আরেকটা পণ্য</button>
          </div>

          {err && <p className="rounded-lg bg-accent-soft px-3 py-2 text-sm text-accent">{err}</p>}
          <button onClick={save} disabled={busy || !lines.length} className="btn-primary w-full py-3 text-lg">
            <Icon name="check" /> {busy ? "সেভ হচ্ছে…" : `মেমো সেভ করুন · ${taka(total)}`}
          </button>
        </section>

        <section className="space-y-2">
          <div className="text-sm font-semibold text-muted print:hidden">মেমো দেখতে যেমন হবে</div>
          <MemoSheet shop={shopName} area={area} at={nowIso} customer={cust?.name ?? walkIn} lines={lines} total={total} paid={paid} />
        </section>
      </div>

      {memos.length > 0 && (
        <section className="card print:hidden">
          <h2 className="mb-2 font-semibold">আগের মেমো</h2>
          <ul className="divide-y divide-line">
            {memos.slice(0, 8).map((m) => (
              <li key={m.id}>
                <button onClick={() => setSaved(m)} className="flex w-full items-center justify-between py-2 text-left text-sm hover:text-brand">
                  <span>#{toBn(m.number)} · {m.customerName ?? "নগদ ক্রেতা"} · {toBn(m.items.length)}টি পণ্য</span>
                  <span className={`font-semibold ${m.paid === "CREDIT" ? "text-accent" : "text-brand"}`}>{taka(m.total)}{m.paid === "CREDIT" && " · বাকি"}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
