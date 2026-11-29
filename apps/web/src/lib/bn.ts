import type { Customer } from "./mock";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

export function toBn(n: number | string): string {
  return String(n).replace(/[0-9]/g, (d) => BN_DIGITS[+d]);
}

export function fromBn(s: string): string {
  return s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

export function taka(n: number): string {
  return "৳" + toBn(Math.round(n).toLocaleString("en-IN"));
}

export function num(n: number): string {
  return toBn(n.toLocaleString("en-IN"));
}

export function daysSince(iso: string, now = new Date("2026-11-28T18:00:00")): number {
  return Math.floor((now.getTime() - new Date(iso).getTime()) / 86400000);
}

export function timeBn(iso: string): string {
  const d = new Date(iso);
  return toBn(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
}

// ---------------------------------------------------------------------------
// Rule-based stand-in for the "Voice + LLM" intent service.
// The production version sends the Whisper transcript to an LLM with a JSON
// schema; this keeps the same output shape so the UI does not change.
// ---------------------------------------------------------------------------
export type ParsedIntent = {
  type: "credit" | "payment" | "sale" | "unknown";
  customerId?: string;
  customerName?: string;
  amount?: number;
  confidence: number;
  raw: string;
};

const WORD_NUMS: Record<string, number> = {
  "এক": 1, "দুই": 2, "তিন": 3, "চার": 4, "পাঁচ": 5, "ছয়": 6, "সাত": 7, "আট": 8, "নয়": 9, "দশ": 10,
  "বিশ": 20, "ত্রিশ": 30, "চল্লিশ": 40, "পঞ্চাশ": 50, "একশ": 100, "দুইশ": 200, "তিনশ": 300, "চারশ": 400,
  "পাঁচশ": 500, "হাজার": 1000,
};

export function parseVoice(text: string, customers: Customer[]): ParsedIntent {
  const t = fromBn(text.trim());
  let amount: number | undefined;
  const m = t.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
  if (m) amount = parseFloat(m[1]);
  else {
    for (const [w, v] of Object.entries(WORD_NUMS)) if (t.includes(w)) amount = Math.max(amount ?? 0, v);
  }

  let type: ParsedIntent["type"] = "unknown";
  if (/বাকি|বাকিতে|ধার/.test(t)) type = "credit";
  if (/জমা|শোধ|পরিশোধ|দিয়ে গেল|দিলেন|ফেরত/.test(t)) type = "payment";
  if (/বিক্রি|বেচা|নগদ/.test(t)) type = "sale";

  let customer: Customer | undefined;
  for (const c of customers) {
    const first = c.name.split(" ")[0];
    if (t.includes(c.name) || t.includes(first)) {
      customer = c;
      break;
    }
  }

  let confidence = 0.3;
  if (amount) confidence += 0.3;
  if (type !== "unknown") confidence += 0.25;
  if (customer || type === "sale") confidence += 0.15;

  return {
    type,
    amount,
    customerId: customer?.id,
    customerName: customer?.name ?? (type !== "sale" ? guessName(t) : undefined),
    confidence: Math.min(confidence, 0.98),
    raw: text,
  };
}

function guessName(t: string): string | undefined {
  const m = t.match(/^(\S+\s(?:ভাই|আপা|সাহেব|খালা|মিয়া|চাচা))/);
  return m?.[1];
}

export const typeLabel: Record<string, string> = {
  credit: "বাকি",
  payment: "জমা",
  sale: "নগদ বিক্রি",
  stock: "স্টক যোগ",
  unknown: "বোঝা যায়নি",
};
