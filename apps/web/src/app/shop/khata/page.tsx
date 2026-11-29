"use client";

import { useState } from "react";
import { Icon, Modal } from "@/components/ui";
import { daysSince, taka, toBn } from "@/lib/bn";
import { SHOP, type Customer } from "@/lib/mock";
import { useStore } from "@/lib/store";

function reminderText(c: Customer) {
  const d = daysSince(c.lastPaid);
  const polite = d > 45 ? "আপনার সুবিধামতো এই সপ্তাহের মধ্যে" : "সময় করে";
  return `আসসালামু আলাইকুম ${c.name}, ${SHOP.name}-এ আপনার ${taka(c.due)} বাকি আছে। ${polite} পরিশোধ করলে কৃতজ্ঞ থাকব। ধন্যবাদ — ${SHOP.owner}`;
}

// Stand-in for the PyTorch credit-limit model + XAI. Returns reasons in Bangla.
function limitReasons(c: Customer) {
  const d = daysSince(c.lastPaid);
  const r: { text: string; good: boolean }[] = [];
  r.push(c.reliability > 0.75 ? { text: "সময়মতো বাকি শোধের ইতিহাস ভালো", good: true } : { text: "আগে কয়েকবার দেরিতে শোধ করেছেন", good: false });
  r.push(d < 20 ? { text: `শেষ জমা ${toBn(d)} দিন আগে`, good: true } : { text: `${toBn(d)} দিন কোনো জমা নেই`, good: false });
  r.push(c.due <= c.creditLimit ? { text: "বর্তমান বাকি সীমার মধ্যে", good: true } : { text: "বর্তমান বাকি সীমা ছাড়িয়েছে", good: false });
  return r;
}

type SendStatus = "sent" | "logged" | "failed" | "demo";
type LedgerRow = { id: string; date: string; type: "CREDIT" | "PAYMENT"; note: string | null; amount: number; balance: number };
type MemoRow = { id: string; number: number; items: { name: string; unit: string; qty: number; price: number }[]; total: number; paid: string; createdAt: string };
type Detail = { reasons: { text: string; good: boolean }[]; ledger: LedgerRow[]; opening: number; memos: MemoRow[]; summary: { credit: number; paid: number; bought: number } };
const dateBn = (iso: string) => new Date(iso).toLocaleDateString("bn-BD", { day: "numeric", month: "short", year: "numeric" });

// New customer form (name, phone, credit limit, due carried over from the paper khata).
function NewCustomer({ onDone }: { onDone: () => void }) {
  const { addCustomer } = useStore();
  const [f, setF] = useState({ name: "", phone: "", creditLimit: "1500", openingDue: "" });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const field = (k: keyof typeof f, label: string, hint: string, numeric = false) => (
    <label className="block text-sm">
      <span className="font-medium">{label}</span> <span className="text-xs text-muted">{hint}</span>
      <input value={f[k]} onChange={(e) => setF({ ...f, [k]: numeric ? e.target.value.replace(/[^0-9]/g, "") : e.target.value })} inputMode={numeric ? "numeric" : undefined} className="mt-1 w-full rounded-lg border border-line px-3 py-2" />
    </label>
  );
  async function save() {
    if (!f.name.trim()) return setErr("কাস্টমারের নাম দিন।");
    setBusy(true);
    setErr(null);
    try {
      await addCustomer({ name: f.name.trim(), phone: f.phone.trim() || undefined, creditLimit: +f.creditLimit || 0, openingDue: +f.openingDue || 0 });
      onDone();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-3">
      {field("name", "নাম", "(যেমন: হাবিব ভাই)")}
      {field("phone", "ফোন নম্বর", "(রিমাইন্ডার পাঠাতে)", true)}
      {field("creditLimit", "বাকির সীমা (৳)", "(এর বেশি বাকি দিলে সতর্ক করবে)", true)}
      {field("openingDue", "আগের বাকি (৳)", "(কাগজের খাতায় যা ছিল, না থাকলে খালি রাখুন)", true)}
      {err && <p className="rounded-lg bg-accent-soft px-3 py-2 text-sm text-accent">{err}</p>}
      <button onClick={save} disabled={busy} className="btn-primary w-full">{busy ? "সেভ হচ্ছে…" : "কাস্টমার যোগ করুন"}</button>
    </div>
  );
}

// Where a reminder went. Without an SMS gateway the server only records it, so offer
// the shopkeeper's own WhatsApp / SMS app with the message already written.
function ReminderDone({ phone, message, status }: { phone: string; message: string; status: SendStatus }) {
  const intl = phone.replace(/\D/g, "").replace(/^0/, "880");
  const text = encodeURIComponent(message);
  return (
    <div className="mt-2 space-y-2 rounded-lg bg-brand-soft p-3 text-sm">
      <p className="font-medium text-brand">
        {status === "sent" ? `✓ SMS গেটওয়ে দিয়ে ${phone} নম্বরে পাঠানো হয়েছে` : status === "failed" ? "SMS গেটওয়ে পাঠাতে পারেনি" : "✓ রিমাইন্ডার খাতায় রেকর্ড হয়েছে"}
      </p>
      {status !== "sent" && (
        <>
          <p className="text-muted">
            এখনো কোনো SMS গেটওয়ে (যেমন SSL Wireless, BulkSMSBD) যুক্ত নেই, তাই মেসেজ নিজে থেকে কাস্টমারের ফোনে যায়নি।
            নিচের বাটনে চাপলে মেসেজটা লেখা অবস্থায় আপনার WhatsApp বা SMS অ্যাপ খুলবে। শুধু Send চাপুন।
          </p>
          {phone ? (
            <div className="flex gap-2">
              <a href={`https://wa.me/${intl}?text=${text}`} target="_blank" rel="noreferrer" className="btn-primary flex-1 py-2 text-sm">WhatsApp-এ পাঠান</a>
              <a href={`sms:${phone}?body=${text}`} className="btn-ghost flex-1 py-2 text-sm">ফোনের SMS অ্যাপে</a>
            </div>
          ) : (
            <p className="text-accent">এই কাস্টমারের ফোন নম্বর খাতায় নেই।</p>
          )}
        </>
      )}
    </div>
  );
}

export default function KhataPage() {
  const { customers, txns, memos, sendReminder, addTxn } = useStore();
  const [adding, setAdding] = useState(false);
  const [sel, setSel] = useState<Customer | null>(null);
  const [agentOpen, setAgentOpen] = useState(false);
  const [sent, setSent] = useState<Record<string, SendStatus>>({});
  const send = async (id: string, msg: string) => {
    await sendReminder(id, msg);
    setSent((s) => ({ ...s, [id]: "demo" }));
  };
  const phoneOf = (id: string) => customers.find((c) => c.id === id)?.phone ?? "";
  const [amt, setAmt] = useState("");

  const openAgent = () => setAgentOpen(true);

  const sorted = [...customers].sort((a, b) => b.due - a.due);
  const total = customers.reduce((a, c) => a + c.due, 0);
  const due = customers.filter((c) => c.due > 0 && daysSince(c.lastPaid) >= 25);
  const current = sel ? customers.find((c) => c.id === sel.id)! : null;
  // Ledger with a running balance, built from the sample data in the browser.
  const view: Detail | null = !current ? null : (() => {
    const own = txns.filter((t) => t.customerId === current.id && (t.type === "credit" || t.type === "payment")).sort((a, b) => a.date.localeCompare(b.date));
    const credit = own.filter((t) => t.type === "credit").reduce((a, t) => a + t.amount, 0);
    const paid = own.filter((t) => t.type === "payment").reduce((a, t) => a + t.amount, 0);
    const opening = current.due - (credit - paid);
    let bal = opening;
    const ms = memos.filter((m) => m.customerId === current.id);
    return {
      reasons: limitReasons(current),
      opening,
      ledger: own.map((t) => {
        bal += t.type === "credit" ? t.amount : -t.amount;
        return { id: t.id, date: t.date, type: t.type === "credit" ? ("CREDIT" as const) : ("PAYMENT" as const), note: t.note, amount: t.amount, balance: bal };
      }),
      memos: ms.map((m) => ({ id: m.id, number: m.number, items: m.items, total: m.total, paid: m.paid, createdAt: m.at })),
      summary: { credit, paid, bought: ms.reduce((a, m) => a + m.total, 0) },
    };
  })();

  return (
    <div className="space-y-4">
      <div className="card hero-grad border-0 text-white shadow-lg shadow-brand/25">
        <div className="text-sm opacity-80">মোট পাওনা</div>
        <div className="text-3xl font-bold">{taka(total)}</div>
        <div className="text-sm opacity-80">{toBn(customers.filter((c) => c.due > 0).length)} জন কাস্টমারের কাছে</div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
      <button onClick={() => setAdding(true)} className="card flex w-full items-center gap-3 text-left hover:border-brand">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-2xl font-bold text-brand">+</span>
        <div className="flex-1">
          <div className="font-semibold">নতুন কাস্টমার যোগ করুন</div>
          <div className="text-xs text-muted">নাম, ফোন, বাকির সীমা আর কাগজের খাতার আগের বাকি</div>
        </div>
        <Icon name="arrow" className="h-5 w-5 shrink-0 text-muted" />
      </button>
      <button onClick={openAgent} className="card flex w-full items-center gap-3 text-left hover:border-accent">
        <span className="rounded-xl bg-accent-soft p-2 text-accent">🤖</span>
        <div className="flex-1">
          <div className="font-semibold">বাকি আদায় এজেন্ট</div>
          <div className="text-xs text-muted">{toBn(due.length)} জনকে মনে করানো দরকার। এজেন্ট মেসেজ লিখে দেবে।</div>
        </div>
        <Icon name="arrow" className="h-5 w-5 shrink-0 text-muted" />
      </button>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="নতুন কাস্টমার">
        {adding && <NewCustomer onDone={() => setAdding(false)} />}
      </Modal>

      <ul className="grid gap-2 lg:grid-cols-2 lg:gap-3">
        {sorted.map((c) => {
          const d = daysSince(c.lastPaid);
          const over = c.due > c.creditLimit;
          return (
            <li key={c.id}>
              <button onClick={() => setSel(c)} className="card flex w-full items-center gap-3 text-left hover:border-brand">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-soft to-accent-soft font-bold text-brand">{c.name[0]}</span>
                <div className="flex-1">
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-muted">
                    শেষ জমা {toBn(d)} দিন আগে
                    {over && <span className="ml-1 chip bg-accent-soft text-accent">সীমা ছাড়িয়েছে</span>}
                  </div>
                </div>
                <div className={`text-right font-bold ${c.due === 0 ? "text-muted" : d >= 30 ? "text-accent" : "text-ink"}`}>{taka(c.due)}</div>
              </button>
            </li>
          );
        })}
      </ul>

      <Modal wide open={!!current} onClose={() => { setSel(null); setAmt(""); }} title={current ? `${current.name}${current.phone ? ` · ${current.phone}` : ""}` : ""}>
        {current && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-paper p-3">
                <div className="text-xs text-muted">বর্তমান বাকি</div>
                <div className="text-xl font-bold text-accent">{taka(current.due)}</div>
              </div>
              <div className="rounded-xl bg-paper p-3">
                <div className="text-xs text-muted">নিরাপদ বাকির সীমা (AI)</div>
                <div className="text-xl font-bold text-brand">{taka(current.creditLimit)}</div>
              </div>
            </div>
            <div>
              <div className="mb-1 text-xs font-semibold text-muted">সীমা কেন এমন?</div>
              <ul className="space-y-1 text-sm">
                {limitReasons(current).map((r) => (
                  <li key={r.text} className="flex items-center gap-2">
                    <span className={r.good ? "text-brand" : "text-accent"}>{r.good ? "▲" : "▼"}</span>{r.text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-2">
              <input value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" placeholder="টাকা" className="w-24 rounded-lg border border-line px-3" />
              <button disabled={!amt} onClick={async () => { await addTxn({ type: "credit", customerId: current.id, amount: +amt, note: `${current.name} বাকি নিল`, source: "manual" }); setAmt(""); }} className="btn-ghost flex-1">+ বাকি</button>
              <button disabled={!amt} onClick={async () => { await addTxn({ type: "payment", customerId: current.id, amount: +amt, note: `${current.name} জমা দিলেন`, source: "manual" }); setAmt(""); }} className="btn-primary flex-1">জমা</button>
            </div>

            {current.due > 0 && (
              <div className="rounded-xl border border-line p-3">
                <div className="text-xs text-muted">রিমাইন্ডার মেসেজ {current.phone && `· ${current.phone}`}</div>
                <p className="mt-1 text-sm">{reminderText(current)}</p>
                {sent[current.id] ? (
                  <ReminderDone phone={current.phone} message={reminderText(current)} status={sent[current.id]} />
                ) : (
                  <button onClick={() => send(current.id, reminderText(current))} className="btn-accent mt-2 w-full"><Icon name="send" className="h-4 w-4" /> পাঠান</button>
                )}
              </div>
            )}

            {!view ? (
              <div className="flex items-center gap-2 text-sm text-muted"><span className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" /> হিসাব আনা হচ্ছে…</div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
                  {([
                    ["মোট বাকি নিয়েছেন", view.summary.credit, "text-accent"],
                    ["মোট জমা দিয়েছেন", view.summary.paid, "text-brand"],
                    ["মেমোতে কেনাকাটা", view.summary.bought, "text-ink"],
                    ["এখন বাকি", current.due, "text-accent"],
                  ] as const).map(([l, v, c]) => (
                    <div key={l} className="rounded-xl bg-paper p-2.5">
                      <div className="text-xs text-muted">{l}</div>
                      <div className={`font-bold ${c}`}>{taka(v)}</div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="mb-1 text-sm font-semibold">বাকির হিসাব (লেজার)</div>
                  <div className="overflow-x-auto rounded-xl border border-line">
                    <table className="w-full text-sm">
                      <thead className="bg-paper text-left text-xs text-muted">
                        <tr><th className="px-3 py-2">তারিখ</th><th>বিবরণ</th><th className="text-right">বাকি (+)</th><th className="text-right">জমা (−)</th><th className="px-3 text-right">মোট বাকি</th></tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {view.opening !== 0 && (
                          <tr className="text-muted"><td className="px-3 py-1.5">—</td><td>আগের খাতা থেকে</td><td /><td /><td className="px-3 text-right">{taka(view.opening)}</td></tr>
                        )}
                        {view.ledger.length === 0 && <tr><td colSpan={5} className="px-3 py-3 text-center text-muted">এখনো কোনো লেনদেন নেই</td></tr>}
                        {view.ledger.map((r) => (
                          <tr key={r.id}>
                            <td className="whitespace-nowrap px-3 py-1.5">{dateBn(r.date)}</td>
                            <td className="text-muted">{r.note ?? (r.type === "CREDIT" ? "বাকি" : "জমা")}</td>
                            <td className="text-right text-accent">{r.type === "CREDIT" ? taka(r.amount) : ""}</td>
                            <td className="text-right text-brand">{r.type === "PAYMENT" ? taka(r.amount) : ""}</td>
                            <td className="px-3 text-right font-semibold">{taka(r.balance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <div className="mb-1 text-sm font-semibold">কেনাকাটার ইতিহাস (মেমো)</div>
                  {view.memos.length === 0 ? (
                    <p className="rounded-xl bg-paper px-3 py-2 text-sm text-muted">এই কাস্টমারের নামে এখনো কোনো মেমো হয়নি। “মেমো বানান” পেজে কাস্টমার বাছাই করে মেমো করলে এখানে দেখাবে।</p>
                  ) : (
                    <ul className="space-y-2">
                      {view.memos.map((m) => (
                        <li key={m.id} className="rounded-xl border border-line p-3 text-sm">
                          <div className="flex justify-between font-medium">
                            <span>মেমো #{toBn(m.number)} · {dateBn(m.createdAt)}</span>
                            <span className={m.paid === "CREDIT" ? "text-accent" : "text-brand"}>{taka(m.total)} · {m.paid === "CREDIT" ? "বাকি" : "নগদ"}</span>
                          </div>
                          <div className="mt-1 text-muted">{m.items.map((i) => `${i.name} ${toBn(i.qty)} ${i.unit}`).join(", ")}</div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      <Modal open={agentOpen} onClose={() => setAgentOpen(false)} title="বাকি আদায় এজেন্ট">
        <p className="mb-3 text-sm text-muted">
          এজেন্ট বাকির পরিমাণ আর কতদিন পুরনো দেখে ঠিক করেছে কাকে মনে করাতে হবে। আপনি অনুমোদন দিলেই পাঠাবে।
        </p>
        <div className="space-y-3">
          {due.map((c) => ({ id: c.id, name: c.name, msg: reminderText(c), info: `${taka(c.due)} · ${toBn(daysSince(c.lastPaid))} দিন` })).map((c) => (
            <div key={c.id} className="rounded-xl border border-line p-3">
              <div className="flex justify-between text-sm font-semibold">
                <span>{c.name}</span>
                <span className="text-accent">{c.info}</span>
              </div>
              <p className="mt-1 text-sm text-ink/80">{c.msg}</p>
              {sent[c.id] ? (
                <ReminderDone phone={phoneOf(c.id)} message={c.msg} status={sent[c.id]} />
              ) : (
                <button onClick={() => send(c.id, c.msg)} className="btn-accent mt-2 w-full py-2 text-sm">অনুমোদন দিয়ে পাঠান</button>
              )}
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
