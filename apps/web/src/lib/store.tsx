"use client";

// Round 1 static prototype: all data is sample data kept in the browser (localStorage).
// There is no server, database or AI call in this build.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { customers as seedCustomers, initialTxns, products as seedProducts, SHOP, type Customer, type Product, type Txn } from "./mock";

type Reminder = { customerId: string; message: string; at: string };
type Order = { id: string; distributor: string; items: string; amount: number; at: string };
type NewTxn = Omit<Txn, "id" | "date">;
export type MemoLine = { productId: string; name: string; unit: string; qty: number; price: number };
export type Memo = { id: string; number: number; customerId?: string; customerName?: string; items: MemoLine[]; total: number; paid: "CASH" | "CREDIT"; at: string };
export type NewMemo = { customerId?: string; customerName?: string; paid: "CASH" | "CREDIT"; items: { productId: string; qty: number; price: number }[] };

type State = {
  products: Product[];
  customers: Customer[];
  txns: Txn[];
  reminders: Reminder[];
  orders: Order[];
  memos: Memo[];
  shopName: string;
  area: string;
};

type Store = State & {
  addTxn: (t: NewTxn) => Promise<void>;
  createMemo: (m: NewMemo) => Promise<Memo>;
  addCustomer: (c: { name: string; phone?: string; creditLimit?: number; openingDue?: number }) => Promise<void>;
  addStock: (items: { productId: string; qty: number; price: number }[], source: Txn["source"]) => Promise<void>;
  sendReminder: (customerId: string, message: string) => Promise<void>;
  placeOrder: (distributor: string, items: string, amount: number) => void;
  reset: () => void;
};

const KEY = "dokanmind-demo-v1";
const seed = (): State => ({ products: seedProducts, customers: seedCustomers, txns: initialTxns, reminders: [], orders: [], memos: [], shopName: SHOP.name, area: SHOP.area });

const Ctx = createContext<Store | null>(null);
const uid = () => Math.random().toString(36).slice(2, 9);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(seed);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate sample data once on mount
      if (raw) setState({ ...seed(), ...JSON.parse(raw) });
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, loaded]);

  const now = () => new Date().toISOString();

  const store: Store = {
    ...state,
    addTxn: async (t) =>
      setState((s) => {
        const customers = s.customers.map((c) => {
          if (c.id !== t.customerId) return c;
          if (t.type === "credit") return { ...c, due: c.due + t.amount };
          if (t.type === "payment") return { ...c, due: Math.max(0, c.due - t.amount), lastPaid: now() };
          return c;
        });
        return { ...s, customers, txns: [{ ...t, id: uid(), date: now() }, ...s.txns] };
      }),
    addCustomer: async (c) => {
      if (state.customers.some((x) => x.name === c.name)) throw new Error(`"${c.name}" নামে কাস্টমার আগে থেকেই আছে`);
      const id = uid();
      setState((s) => ({
        ...s,
        customers: [...s.customers, { id, name: c.name, phone: c.phone ?? "", due: c.openingDue ?? 0, lastPaid: now(), creditLimit: c.creditLimit ?? 1000, reliability: 0.8 }],
        txns: c.openingDue ? [{ id: uid(), date: now(), type: "credit" as const, customerId: id, amount: c.openingDue, note: "আগের খাতার বাকি", source: "manual" as const }, ...s.txns] : s.txns,
      }));
    },
    createMemo: async (m) => {
      const items = m.items.map((i) => {
        const p = state.products.find((x) => x.id === i.productId)!;
        if (p.stock < i.qty) throw new Error(`${p.name}: স্টকে আছে মাত্র ${p.stock} ${p.unit}`);
        return { ...i, name: p.name, unit: p.unit };
      });
      const total = items.reduce((a, i) => a + i.qty * i.price, 0);
      const cust = state.customers.find((c) => c.id === m.customerId);
      const memo: Memo = { id: uid(), number: (state.memos[0]?.number ?? 1000) + 1, customerId: cust?.id, customerName: cust?.name ?? m.customerName, items, total, paid: m.paid, at: now() };
      setState((s) => ({
        ...s,
        memos: [memo, ...s.memos],
        products: s.products.map((p) => {
          const it = items.find((i) => i.productId === p.id);
          return it ? { ...p, stock: p.stock - it.qty } : p;
        }),
        customers: s.customers.map((c) => (m.paid === "CREDIT" && c.id === cust?.id ? { ...c, due: c.due + total } : c)),
        txns: [
          ...(m.paid === "CREDIT" && cust ? [{ id: uid(), date: now(), type: "credit" as const, customerId: cust.id, amount: total, note: `মেমো #${memo.number}: ${cust.name} বাকিতে নিল`, source: "manual" as const }] : []),
          { id: uid(), date: now(), type: "sale" as const, amount: total, note: `মেমো #${memo.number}: ${items.map((i) => i.name).join(", ")}`, source: "manual" as const },
          ...s.txns,
        ],
      }));
      return memo;
    },
    addStock: async (items, source) =>
      setState((s) => {
        const products = s.products.map((p) => {
          const it = items.find((i) => i.productId === p.id);
          return it ? { ...p, stock: p.stock + it.qty, buyPrice: it.price } : p;
        });
        const total = items.reduce((a, i) => a + i.qty * i.price, 0);
        const note = items.map((i) => `${s.products.find((p) => p.id === i.productId)?.name} ${i.qty}`).join(", ");
        return { ...s, products, txns: [{ id: uid(), date: now(), type: "stock", amount: total, note, source }, ...s.txns] };
      }),
    sendReminder: async (customerId, message) => setState((s) => ({ ...s, reminders: [{ customerId, message, at: now() }, ...s.reminders] })),
    placeOrder: (distributor, items, amount) => setState((s) => ({ ...s, orders: [{ id: uid(), distributor, items, amount, at: now() }, ...s.orders] })),
    reset: () => setState(seed()),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
