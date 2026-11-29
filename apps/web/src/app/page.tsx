import Link from "next/link";
import { Icon } from "@/components/ui";

const roles = [
  { href: "/shop", icon: "mic", title: "দোকানদারের অ্যাপ", desc: "বাংলা ভয়েসে হিসাব, মেমো স্ক্যান, পূর্বাভাস, অটো-অর্ডার, বাকি আদায়", cta: "রহিম চাচা হিসেবে দেখুন", main: true },
  { href: "/distributor", icon: "truck", title: "ডিস্ট্রিবিউটর পোর্টাল", desc: "অর্ডার ইনবক্স, এলাকার আগাম চাহিদা, ডেলিভারি রুট", cta: "পোর্টাল দেখুন" },
  { href: "/fmcg", icon: "chart", title: "FMCG ড্যাশবোর্ড", desc: "মাঠের বিক্রির হিটম্যাপ, অফারের প্রভাব, স্টক-আউট সতর্কতা", cta: "ড্যাশবোর্ড দেখুন" },
];

const steps = [
  ["সকাল", "ঈদের আগে সেমাই-চিনির পূর্বাভাস, কারণসহ"],
  ["দুপুর", "মেমোর ছবি থেকে স্টক এন্ট্রি"],
  ["বিকেল", "“করিম ভাই ৩৫০ টাকার বাকি নিল”: ভয়েসেই খাতা"],
  ["রাত", "এজেন্ট ভদ্র ভাষায় বাকির রিমাইন্ডার পাঠায়"],
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="text-xs font-semibold tracking-[0.2em] text-brand">AETHERMIND 2026 · TRACK 03: FMCG & RETAIL</div>
        <h1 className="mt-4 text-5xl font-bold tracking-tight sm:text-6xl">
          Dokan<span className="bg-linear-to-r from-brand to-accent bg-clip-text text-transparent">Mind</span>
        </h1>
        <p className="mt-2 text-xl text-brand">পাড়ার মুদি দোকানের জন্য AI ম্যানেজার</p>
        <div className="mt-6 max-w-2xl rounded-2xl border-l-4 border-brand bg-linear-to-r from-brand-soft to-accent-soft px-5 py-4">
          <p className="text-lg">ডিজিটাল খাতা না, <b>ডিজিটাল ম্যানেজার।</b></p>
          <p className="mt-1 text-muted">দোকানদার মুখে বললেই হিসাব রাখে, কী কতটা কিনতে হবে আগে থেকে বলে দেয়, আর নিজেই অর্ডার ও বাকি আদায়ের কাজ সামলায়।</p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {roles.map((r) => (
            <Link key={r.href} href={r.href} className={`card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lg ${r.main ? "border-brand/50 ring-2 ring-brand/15" : ""}`}>
              <span className={`w-fit rounded-xl p-2.5 ${r.main ? "hero-grad text-white" : "bg-brand-soft text-brand"}`}><Icon name={r.icon} className="h-6 w-6" /></span>
              <h2 className="mt-3 text-lg font-semibold">{r.title}</h2>
              <p className="mt-1 flex-1 text-sm text-muted">{r.desc}</p>
              <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand group-hover:gap-2">{r.cta} <Icon name="arrow" className="h-4 w-4" /></span>
            </Link>
          ))}
        </div>

        <h3 className="mt-12 font-semibold">ডেমোতে রহিম চাচার একটা দিন</h3>
        <ol className="mt-3 grid gap-3 sm:grid-cols-4">
          {steps.map(([t, d]) => (
            <li key={t} className="card text-sm">
              <div className="font-semibold text-brand">{t}</div>
              <div className="mt-1">{d}</div>
            </li>
          ))}
        </ol>

        <p className="mt-10 text-xs text-muted">
          এটা Round 1-এর স্ট্যাটিক প্রোটোটাইপ: সব ডেটা নমুনা, সব কিছু ব্রাউজারেই চলে। সার্ভার, ডেটাবেস আর AI বিল্ড পর্বে (১১–২০ ডিসেম্বর) তৈরি হবে।
        </p>
      </div>
    </div>
  );
}
