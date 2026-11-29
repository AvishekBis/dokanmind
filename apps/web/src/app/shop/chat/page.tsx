"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { num, taka } from "@/lib/bn";
import { ragDocs, type Customer, type Product } from "@/lib/mock";
import { useStore } from "@/lib/store";

type Msg = { role: "user" | "ai"; text: string; sources?: string[] };

const SUGGEST = ["এখন কোন সাবানে অফার আছে?", "গত মাসে কোন পণ্যে সবচেয়ে বেশি লাভ হয়েছে?", "কার কাছে সবচেয়ে বেশি বাকি?", "ট্রেড লাইসেন্স কবে নবায়ন করতে হয়?"];

// Stand-in for RAG + LLM: keyword retrieval over the knowledge base + data queries.
function answer(q: string, products: Product[], customers: Customer[]): Msg {
  if (/লাভ|মুনাফা/.test(q)) {
    const monthly: Record<string, number> = { p1: 120, p2: 60, p3: 95, p4: 40, p5: 300, p6: 50, p7: 22, p8: 180, p9: 30, p10: 45 };
    const ranked = products.map((p) => ({ p, profit: (p.sellPrice - p.buyPrice) * (monthly[p.id] ?? 0) })).sort((a, b) => b.profit - a.profit);
    const [a, b] = ranked;
    return { role: "ai", text: `গত মাসে সবচেয়ে বেশি লাভ হয়েছে ${a.p.name}-এ, ${taka(a.profit)}। এরপর ${b.p.name}, ${taka(b.profit)}। ${a.p.name} বেশি বিক্রি হয়েছে বলে লাভ বেশি, প্রতি ${a.p.unit}-এ মার্জিন অল্প হলেও।`, sources: ["আপনার দোকানের বিক্রির খাতা (নভেম্বর)"] };
  }
  if (/বাকি|পাওনা/.test(q)) {
    const top = [...customers].sort((a, b) => b.due - a.due).slice(0, 3);
    return { role: "ai", text: `সবচেয়ে বেশি বাকি: ${top.map((c) => `${c.name} ${taka(c.due)}`).join(", ")}। বাকির খাতা থেকে এজেন্টকে দিয়ে রিমাইন্ডার পাঠাতে পারেন।`, sources: ["আপনার বাকির খাতা"] };
  }
  if (/স্টক|কম আছে|শেষ/.test(q)) {
    const low = products.filter((p) => p.stock < p.reorderLevel);
    return { role: "ai", text: low.length ? `স্টক কম: ${low.map((p) => `${p.name} (${num(p.stock)} ${p.unit})`).join(", ")}।` : "সব পণ্যের স্টক ঠিক আছে।", sources: ["আপনার স্টক"] };
  }
  const hits = ragDocs.map((d) => ({ d, s: d.keys.filter((k) => q.includes(k)).length })).filter((h) => h.s > 0).sort((a, b) => b.s - a.s);
  if (hits.length) {
    const d = hits[0].d;
    return { role: "ai", text: d.text, sources: [d.title] };
  }
  return { role: "ai", text: "এই প্রশ্নের নির্ভরযোগ্য উত্তর আমার কাছে নেই। অফার, লাভ, বাকি, স্টক বা লাইসেন্স নিয়ে জিজ্ঞেস করুন।" };
}

export default function ChatPage() {
  const { products, customers } = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "ai", text: "আসসালামু আলাইকুম! দোকান নিয়ে যেকোনো প্রশ্ন করুন।" }]);
  const [q, setQ] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Braces matter: newer browsers return a Promise from scrollIntoView, and an effect must not return one.
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const [thinking, setThinking] = useState(false);

  async function ask(text: string) {
    if (!text.trim() || thinking) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setQ("");
    // Prototype: scripted answers from the sample data.
    setThinking(true);
    setTimeout(() => {
      setMsgs((m) => [...m, answer(text, products, customers)]);
      setThinking(false);
    }, 500);
  }

  return (
    <div className="mx-auto flex h-full max-w-5xl flex-col">
      <div className="flex-1 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : ""}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${m.role === "user" ? "bg-brand text-white" : "border border-line bg-white"}`}>
              {m.text}
              {m.sources && (
                <div className="mt-2 border-t border-line pt-1 text-xs text-muted">সূত্র: {m.sources.join(", ")}</div>
              )}
            </div>
          </div>
        ))}
        {thinking && <div className="w-fit rounded-2xl border border-line bg-white px-4 py-2.5 text-muted">ভাবছি…</div>}
        <div ref={end} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGEST.map((s) => (
          <button key={s} onClick={() => ask(s)} className="chip border border-line bg-white py-1 text-ink hover:border-brand">{s}</button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="sticky bottom-0 mt-3 flex gap-2 bg-paper py-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="প্রশ্ন লিখুন…" className="flex-1 rounded-xl border border-line bg-white px-3 py-2 outline-none focus:border-brand" />
        <button className="btn-primary px-3" aria-label="পাঠান"><Icon name="send" /></button>
      </form>
    </div>
  );
}
