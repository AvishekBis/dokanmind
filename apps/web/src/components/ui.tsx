"use client";

import type { ReactNode } from "react";
import { toBn } from "@/lib/bn";

// ---------- Icons (stroke icons, 24x24) ----------
const paths: Record<string, ReactNode> = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" />,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" /></>,
  book: <><path d="M4 4h11a3 3 0 013 3v13H7a3 3 0 01-3-3z" /><path d="M4 17a3 3 0 013-3h11" /></>,
  box: <><path d="M3 7l9-4 9 4v10l-9 4-9-4z" /><path d="M3 7l9 4 9-4M12 11v10" /></>,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  truck: <><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7" /><circle cx="6" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  bell: <><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z" /><path d="M10 20a2 2 0 004 0" /></>,
  send: <path d="M3 11l18-8-8 18-2-8z" />,
  check: <path d="M5 12l5 5 9-10" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  alert: <><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18h.01" /></>,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  upload: <path d="M12 16V4M6 10l6-6 6 6M4 20h16" />,
  map: <><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" /><path d="M9 4v14M15 6v14" /></>,
  receipt: <><path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.5-2 1.5-2.5-1.5L5 21z" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  wifi: <path d="M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01" />,
};

export function Icon({ name, className = "h-5 w-5" }: { name: keyof typeof paths | string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {paths[name]}
    </svg>
  );
}

// ---------- Line chart with forecast band ----------
export function ForecastChart({ hist, fc, height = 180 }: { hist: number[]; fc: { mean: number; lo: number; hi: number }[]; height?: number }) {
  const W = 340, H = height, P = 24;
  const all = [...hist, ...fc.map((f) => f.hi)];
  const max = Math.max(...all) * 1.1;
  const n = hist.length + fc.length;
  const x = (i: number) => P + (i * (W - P * 2)) / (n - 1);
  const y = (v: number) => H - P - (v / max) * (H - P * 2);
  const histPath = hist.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  const off = hist.length - 1;
  const fcMean = [hist[off], ...fc.map((f) => f.mean)].map((v, i) => `${i ? "L" : "M"}${x(off + i)},${y(v)}`).join(" ");
  const band =
    fc.map((f, i) => `${i ? "L" : "M"}${x(off + 1 + i)},${y(f.hi)}`).join(" ") +
    " " + [...fc].reverse().map((f, i) => `L${x(off + fc.length - i)},${y(f.lo)}`).join(" ") + " Z";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="বিক্রির ইতিহাস ও পূর্বাভাস">
      {[0.25, 0.5, 0.75, 1].map((g) => (
        <line key={g} x1={P} x2={W - P} y1={y(max * g / 1.1)} y2={y(max * g / 1.1)} stroke="#eeeaf8" />
      ))}
      <line x1={x(off)} x2={x(off)} y1={P / 2} y2={H - P} stroke="#b4a9d6" strokeDasharray="3 3" />
      <text x={x(off) - 4} y={P / 2 + 8} textAnchor="end" fontSize="10" fill="#6b6585">আজ</text>
      <path d={band} fill="#d63c6b" opacity={0.15} />
      <path d={histPath} fill="none" stroke="#6d4ae0" strokeWidth={2.2} />
      <path d={fcMean} fill="none" stroke="#d63c6b" strokeWidth={2.2} strokeDasharray="5 4" />
      <text x={P} y={H - 6} fontSize="10" fill="#6b6585">১৪ দিন আগে</text>
      <text x={W - P} y={H - 6} fontSize="10" fill="#6b6585" textAnchor="end">১৪ দিন পর</text>
    </svg>
  );
}

// ---------- SHAP-style horizontal bar chart ----------
export function ShapBars({ items }: { items: { feature: string; impact: number }[] }) {
  const max = Math.max(...items.map((i) => Math.abs(i.impact)));
  return (
    <div className="space-y-2">
      {items.map((it) => {
        const pos = it.impact >= 0;
        const w = (Math.abs(it.impact) / max) * 50;
        return (
          <div key={it.feature} className="text-sm">
            <div className="flex justify-between text-ink">
              <span>{it.feature}</span>
              <span className={pos ? "text-brand font-semibold" : "text-accent font-semibold"}>
                {pos ? "+" : "−"}{toBn(Math.abs(it.impact).toFixed(1))}
              </span>
            </div>
            <div className="relative mt-1 h-2.5 rounded bg-paper">
              <div className="absolute top-0 h-full w-px bg-muted/40" style={{ left: "50%" }} />
              <div
                className={`absolute top-0 h-full rounded ${pos ? "bg-brand" : "bg-accent"}`}
                style={pos ? { left: "50%", width: `${w}%` } : { right: "50%", width: `${w}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- Simple line comparison (promo vs control) ----------
export function CompareChart({ a, b, markAt, labels }: { a: number[]; b: number[]; markAt: number; labels: [string, string] }) {
  const W = 520, H = 200, P = 28;
  const max = Math.max(...a, ...b) * 1.1;
  const min = Math.min(...a, ...b) * 0.9;
  const x = (i: number) => P + (i * (W - P * 2)) / (a.length - 1);
  const y = (v: number) => H - P - ((v - min) / (max - min)) * (H - P * 2);
  const line = (s: number[]) => s.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="অফারের প্রভাব">
      <rect x={x(markAt)} y={P / 2} width={W - P - x(markAt)} height={H - P * 1.5} fill="#d63c6b" opacity={0.07} />
      <text x={x(markAt) + 6} y={P / 2 + 12} fontSize="11" fill="#d63c6b">অফার শুরু</text>
      <path d={line(b)} fill="none" stroke="#b4a9d6" strokeWidth={2} strokeDasharray="4 4" />
      <path d={line(a)} fill="none" stroke="#6d4ae0" strokeWidth={2.4} />
      <g fontSize="11">
        <rect x={P} y={H - 14} width={10} height={3} fill="#6d4ae0" />
        <text x={P + 14} y={H - 10} fill="#221c3a">{labels[0]}</text>
        <rect x={P + 150} y={H - 14} width={10} height={3} fill="#b4a9d6" />
        <text x={P + 164} y={H - 10} fill="#221c3a">{labels[1]}</text>
      </g>
    </svg>
  );
}

export function Stat({ label, value, sub, tone = "brand" }: { label: string; value: string; sub?: string; tone?: "brand" | "accent" | "ink" }) {
  const c = tone === "accent" ? "text-accent" : tone === "ink" ? "text-ink" : "text-brand";
  return (
    <div className="card">
      <div className="text-xs text-muted">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${c}`}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center" onClick={onClose}>
      <div className={`max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl ${wide ? "max-w-3xl" : "max-w-md lg:max-w-xl"}`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="rounded-full p-1 text-muted hover:bg-paper" aria-label="বন্ধ করুন">
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
