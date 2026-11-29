// Mock data for the Prelim prototype. Mirrors the shapes the real API will return.

export type Product = {
  id: string;
  name: string;
  unit: string;
  stock: number;
  reorderLevel: number;
  buyPrice: number;
  sellPrice: number;
  expiry?: string; // ISO date
  category: string;
  sku?: string; // forecast-model product id (API mode)
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  due: number;
  lastPaid: string; // ISO date
  creditLimit: number;
  reliability: number; // 0..1, used for the credit-limit model explanation
};

export type Txn = {
  id: string;
  date: string; // ISO datetime
  type: "sale" | "credit" | "payment" | "stock";
  customerId?: string;
  productId?: string;
  qty?: number;
  amount: number;
  note: string;
  source: "voice" | "manual" | "ocr" | "agent";
};

export type Distributor = {
  id: string;
  name: string;
  company: string;
  prices: Record<string, number>; // productId -> unit price
  offer?: string;
  deliveryDays: number;
};

export const SHOP = {
  name: "রহিম স্টোর",
  owner: "রহিম চাচা",
  area: "মিরপুর-১০, ঢাকা",
  phone: "01XXXXXXXXX",
};

export const products: Product[] = [
  { id: "p1", name: "চিনি", unit: "কেজি", stock: 8, reorderLevel: 15, buyPrice: 118, sellPrice: 130, category: "মুদি" },
  { id: "p2", name: "সেমাই", unit: "প্যাকেট", stock: 6, reorderLevel: 12, buyPrice: 38, sellPrice: 45, expiry: "2027-01-10", category: "মুদি" },
  { id: "p3", name: "সয়াবিন তেল (১ লি.)", unit: "বোতল", stock: 22, reorderLevel: 10, buyPrice: 168, sellPrice: 180, expiry: "2027-06-01", category: "মুদি" },
  { id: "p4", name: "মসুর ডাল", unit: "কেজি", stock: 14, reorderLevel: 10, buyPrice: 105, sellPrice: 120, category: "মুদি" },
  { id: "p5", name: "চাল (মিনিকেট)", unit: "কেজি", stock: 45, reorderLevel: 30, buyPrice: 72, sellPrice: 80, category: "মুদি" },
  { id: "p6", name: "লাক্স সাবান", unit: "পিস", stock: 30, reorderLevel: 15, buyPrice: 58, sellPrice: 65, category: "প্রসাধনী" },
  { id: "p7", name: "গুঁড়া দুধ (৫০০ গ্রা.)", unit: "প্যাকেট", stock: 9, reorderLevel: 8, buyPrice: 410, sellPrice: 440, expiry: "2026-12-12", category: "দুগ্ধ" },
  { id: "p8", name: "বিস্কুট", unit: "প্যাকেট", stock: 40, reorderLevel: 20, buyPrice: 18, sellPrice: 20, expiry: "2026-12-08", category: "স্ন্যাক্স" },
  { id: "p9", name: "ডিটারজেন্ট (৫০০ গ্রা.)", unit: "প্যাকেট", stock: 12, reorderLevel: 10, buyPrice: 95, sellPrice: 110, category: "প্রসাধনী" },
  { id: "p10", name: "লবণ", unit: "কেজি", stock: 25, reorderLevel: 10, buyPrice: 38, sellPrice: 42, category: "মুদি" },
];

export const customers: Customer[] = [
  { id: "c1", name: "করিম ভাই", phone: "01711-000001", due: 850, lastPaid: "2026-11-20", creditLimit: 2000, reliability: 0.86 },
  { id: "c2", name: "সেলিম সাহেব", phone: "01711-000002", due: 1200, lastPaid: "2026-10-27", creditLimit: 1000, reliability: 0.52 },
  { id: "c3", name: "রাশেদা আপা", phone: "01711-000003", due: 320, lastPaid: "2026-11-25", creditLimit: 2500, reliability: 0.94 },
  { id: "c4", name: "জামাল মিয়া", phone: "01711-000004", due: 2150, lastPaid: "2026-10-05", creditLimit: 1500, reliability: 0.38 },
  { id: "c5", name: "নাসির ভাই", phone: "01711-000005", due: 0, lastPaid: "2026-11-27", creditLimit: 3000, reliability: 0.97 },
  { id: "c6", name: "ফাতেমা খালা", phone: "01711-000006", due: 540, lastPaid: "2026-11-15", creditLimit: 1500, reliability: 0.8 },
];

export const distributors: Distributor[] = [
  { id: "d1", name: "আল-আমিন ট্রেডার্স", company: "ফ্রেশ / মেঘনা", prices: { p1: 116, p2: 37, p3: 166, p7: 405 }, offer: "১০ প্যাকেট সেমাইয়ে ১টি ফ্রি", deliveryDays: 1 },
  { id: "d2", name: "মিরপুর ডিস্ট্রিবিউশন", company: "তীর / সিটি", prices: { p1: 119, p2: 36, p3: 165, p7: 412 }, deliveryDays: 1 },
  { id: "d3", name: "বসুন্ধরা এজেন্সি", company: "বসুন্ধরা", prices: { p1: 114, p2: 39, p3: 170, p7: 408 }, offer: "২০ কেজি চিনিতে ২% ছাড়", deliveryDays: 2 },
];

export const initialTxns: Txn[] = [
  { id: "t1", date: "2026-11-28T08:15:00", type: "sale", amount: 640, note: "চাল ৫ কেজি, ডাল ২ কেজি", source: "voice" },
  { id: "t2", date: "2026-11-28T09:02:00", type: "credit", customerId: "c1", amount: 350, note: "করিম ভাই বাকিতে নিল", source: "voice" },
  { id: "t3", date: "2026-11-28T10:30:00", type: "payment", customerId: "c3", amount: 500, note: "রাশেদা আপা জমা দিলেন", source: "manual" },
  { id: "t4", date: "2026-11-28T11:45:00", type: "stock", productId: "p3", qty: 12, amount: 1992, note: "মেমো স্ক্যান: সয়াবিন তেল ১২", source: "ocr" },
  { id: "t5", date: "2026-11-28T12:10:00", type: "sale", amount: 1180, note: "তেল ৪, চিনি ২ কেজি, সাবান ৩", source: "manual" },
];

// 14 days of history + 14 days forecast for a product (units/day). Eid bump near the end.
export function forecastSeries(productId: string) {
  const base: Record<string, number> = { p1: 4.2, p2: 2.1, p3: 3.4, p7: 1.1 };
  const b = base[productId] ?? 2;
  const hist = Array.from({ length: 14 }, (_, i) => +(b * (1 + 0.25 * Math.sin(i / 1.7)) + (i % 7 === 4 ? b * 0.4 : 0)).toFixed(1));
  const fc = Array.from({ length: 14 }, (_, i) => {
    const eid = i >= 7 ? 1 + (i - 6) * 0.14 : 1;
    const v = b * eid * (1 + 0.15 * Math.sin((i + 14) / 1.7));
    return { mean: +v.toFixed(1), lo: +(v * 0.8).toFixed(1), hi: +(v * 1.22).toFixed(1) };
  });
  return { hist, fc };
}

// SHAP-style feature attributions for the forecast explanation (units).
export const explanations: Record<string, { feature: string; impact: number }[]> = {
  p1: [
    { feature: "ঈদ সামনে (৭ দিন পর)", impact: 9.5 },
    { feature: "গত বছর এই সময়ে বিক্রি", impact: 6.2 },
    { feature: "মাসের শুরু (বেতনের সময়)", impact: 3.1 },
    { feature: "সাম্প্রতিক দাম বৃদ্ধি", impact: -1.8 },
    { feature: "বৃষ্টির পূর্বাভাস", impact: -0.9 },
  ],
  p2: [
    { feature: "ঈদ সামনে (৭ দিন পর)", impact: 14.0 },
    { feature: "গত বছর এই সময়ে বিক্রি", impact: 7.4 },
    { feature: "ডিস্ট্রিবিউটরের অফার", impact: 2.2 },
    { feature: "স্টক কম থাকায় হারানো বিক্রি", impact: 1.1 },
  ],
  p3: [
    { feature: "মাসের শুরু (বেতনের সময়)", impact: 4.0 },
    { feature: "ঈদ সামনে", impact: 3.2 },
    { feature: "সাম্প্রতিক দাম বৃদ্ধি", impact: -2.6 },
  ],
  p7: [
    { feature: "শীত শুরু", impact: 2.1 },
    { feature: "মাসের শুরু", impact: 1.4 },
    { feature: "মেয়াদ শেষ হওয়ার কাছাকাছি স্টক", impact: -1.2 },
  ],
};

// ---------- Distributor portal ----------
export const distributorOrders = [
  { id: "o101", shop: "রহিম স্টোর", area: "মিরপুর-১০", items: "সেমাই ×৩০, চিনি ×২৫ কেজি", amount: 3960, status: "new", time: "আজ ০৮:১০", viaAgent: true },
  { id: "o102", shop: "মায়ের দোয়া স্টোর", area: "মিরপুর-১১", items: "সয়াবিন তেল ×২৪", amount: 3960, status: "new", time: "আজ ০৯:৪০", viaAgent: true },
  { id: "o103", shop: "বিসমিল্লাহ জেনারেল", area: "পল্লবী", items: "গুঁড়া দুধ ×১০, সেমাই ×২০", amount: 4790, status: "confirmed", time: "আজ ০৭:২৫", viaAgent: false },
  { id: "o104", shop: "নিউ আলম স্টোর", area: "মিরপুর-১২", items: "চিনি ×৪০ কেজি", amount: 4640, status: "confirmed", time: "গতকাল", viaAgent: true },
  { id: "o105", shop: "সততা মুদি", area: "কাজীপাড়া", items: "সেমাই ×৫০", amount: 1850, status: "delivered", time: "গতকাল", viaAgent: true },
];

export const areaDemand = [
  { product: "সেমাই", thisWeek: 420, nextWeek: 980 },
  { product: "চিনি (কেজি)", thisWeek: 610, nextWeek: 1150 },
  { product: "সয়াবিন তেল", thisWeek: 380, nextWeek: 520 },
  { product: "গুঁড়া দুধ", thisWeek: 140, nextWeek: 210 },
];

export const routeStops = [
  { shop: "সততা মুদি", area: "কাজীপাড়া", eta: "০৯:০০" },
  { shop: "রহিম স্টোর", area: "মিরপুর-১০", eta: "০৯:৪০" },
  { shop: "মায়ের দোয়া স্টোর", area: "মিরপুর-১১", eta: "১০:১৫" },
  { shop: "নিউ আলম স্টোর", area: "মিরপুর-১২", eta: "১০:৫০" },
  { shop: "বিসমিল্লাহ জেনারেল", area: "পল্লবী", eta: "১১:৩০" },
];

// ---------- FMCG dashboard (anonymised, aggregated) ----------
export const fmcgAreas = ["মিরপুর", "মোহাম্মদপুর", "উত্তরা", "যাত্রাবাড়ী", "বাড্ডা", "পুরান ঢাকা"];
export const fmcgProducts = ["সেমাই", "চিনি", "তেল", "দুধ", "সাবান", "বিস্কুট"];
// units sold per 100 shops, last 7 days
export const fmcgHeat: number[][] = [
  [92, 81, 60, 44, 38, 70],
  [75, 70, 55, 50, 41, 66],
  [58, 62, 71, 68, 55, 49],
  [88, 90, 52, 30, 33, 81],
  [64, 58, 47, 41, 52, 60],
  [97, 85, 44, 28, 30, 77],
];

export const promoImpact = {
  name: "সেমাই — ১০+১ ট্রেড অফার",
  start: 7, // index in series where promo starts
  series: [210, 205, 220, 215, 230, 225, 218, 290, 320, 335, 342, 360, 371, 380],
  control: [205, 210, 214, 212, 220, 219, 221, 236, 248, 252, 260, 266, 270, 275],
};

export const stockouts = [
  { area: "পুরান ঢাকা", product: "সেমাই", shops: 38, lostSales: 41000 },
  { area: "যাত্রাবাড়ী", product: "চিনি", shops: 22, lostSales: 28500 },
  { area: "মিরপুর", product: "গুঁড়া দুধ", shops: 11, lostSales: 12200 },
];

// ---------- RAG knowledge snippets ----------
export const ragDocs = [
  { id: "offer-01", title: "ফ্রেশ সেমাই ট্রেড অফার (নভে–ডিসে ২০২৬)", text: "১০ প্যাকেট সেমাই কিনলে ১ প্যাকেট ফ্রি। আল-আমিন ট্রেডার্সের মাধ্যমে প্রযোজ্য।", keys: ["সেমাই", "অফার", "ফ্রি"] },
  { id: "offer-02", title: "লাক্স সাবান অফার", text: "১২ পিস লাক্স সাবানে ৫% ছাড়, ৩১ ডিসেম্বর পর্যন্ত।", keys: ["সাবান", "লাক্স", "অফার"] },
  { id: "offer-03", title: "বসুন্ধরা চিনি ছাড়", text: "২০ কেজি বা তার বেশি চিনি অর্ডারে ২% ছাড়।", keys: ["চিনি", "ছাড়", "অফার"] },
  { id: "rule-01", title: "ট্রেড লাইসেন্স নবায়ন", text: "সিটি কর্পোরেশনের ট্রেড লাইসেন্স প্রতি অর্থবছরে (জুলাই–জুন) নবায়ন করতে হয়; সেপ্টেম্বরের পর নবায়নে জরিমানা লাগতে পারে।", keys: ["লাইসেন্স", "ট্রেড", "নবায়ন"] },
];
