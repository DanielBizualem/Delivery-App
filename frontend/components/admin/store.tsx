"use client";

import { createContext, useContext, useState, type FormEvent, type ReactNode } from "react";

// ---- Sample data. Replace with API calls when you integrate. ----
export type Order = { id: string; to: string; from: string; drop: string; kg: number; status: string;
  fee?: number; payment?: "pending" | "paid" | "rejected"; receiptUrl?: string; biker?: string; minutesAgo?: number };
export type Biker = { id: string; name: string; phone: string; status: string; active: boolean; orders: number };

export const ORDERS: Order[] = [
  { id: "1001", minutesAgo: 5, to: "Recipient A", from: "Pickup address 1", drop: "Drop-off address 1", kg: 2, status: "pending" },
  { id: "1002", minutesAgo: 180, to: "Recipient B", from: "Pickup address 2", drop: "Drop-off address 2", kg: 3, status: "pending", fee: 135, payment: "pending" },
  { id: "1003", minutesAgo: 2900, to: "Recipient C", from: "Pickup address 3", drop: "Drop-off address 3", kg: 1, status: "pending", fee: 85, payment: "paid" },
];
export const BIKERS: Biker[] = [
  { id: "b1", name: "Biker One", phone: "0900000001", status: "available", active: true, orders: 12 },
  { id: "b2", name: "Biker Two", phone: "0900000002", status: "offline", active: true, orders: 0 },
];
export const STATS: Record<string, { label: string; customers: number; orders: number; revenue: number; bars: number[] }> = {
  "7d": { label: "7 days", customers: 8, orders: 24, revenue: 2900, bars: [2, 4, 3, 5, 2, 6, 2] },
  "30d": { label: "30 days", customers: 31, orders: 102, revenue: 12400, bars: [20, 28, 31, 23] },
  "90d": { label: "90 days", customers: 77, orders: 290, revenue: 35100, bars: [84, 96, 110] },
  year: { label: "This year", customers: 240, orders: 1130, revenue: 138000, bars: [60, 70, 82, 75, 90, 95, 88, 101, 110, 115, 120, 124] },
};

export const read = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
};

function useData() {
  const [orders, setOrders] = useState(ORDERS);
  const [bikers, setBikers] = useState(BIKERS);
  const [price, setPrice] = useState({ km: 20, kg: 5 });
  const editOrder = (id: string, c: Partial<Order>) => setOrders((l) => l.map((o) => (o.id === id ? { ...o, ...c } : o)));
  const editBiker = (id: string, c: Partial<Biker>) => setBikers((l) => l.map((b) => (b.id === id ? { ...b, ...c } : b)));
  return { orders, bikers, setBikers, price, setPrice, editOrder, editBiker };
}

// shared by all admin pages, so changes stay while you navigate
const Ctx = createContext<ReturnType<typeof useData> | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useData()}>{children}</Ctx.Provider>;
}

export function useAdmin() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useAdmin must be used inside AdminProvider");
  return value;
}