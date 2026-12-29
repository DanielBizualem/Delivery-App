"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Sample data. Replace with API calls when you integrate.
export type Order = { id: string; to: string; from: string; drop: string; item: string; daysAgo: number;
  step: number; fee?: number; receipt?: string };

export const STEPS = ["Requested", "Priced", "Receipt sent", "Paid", "Accepted", "On the way", "Delivered"];

const SAMPLE: Order[] = [
  { id: "1003", to: "Recipient C", from: "Pickup address 3", drop: "Drop-off address 3", item: "Documents", daysAgo: 0, step: 4, fee: 85 },
  { id: "1002", to: "Recipient B", from: "Pickup address 2", drop: "Drop-off address 2", item: "Clothes", daysAgo: 1, step: 1, fee: 135 },
  { id: "1001", to: "Recipient A", from: "Pickup address 1", drop: "Drop-off address 1", item: "Phone", daysAgo: 45, step: 6, fee: 110 },
];

function useData() {
  const [orders, setOrders] = useState(SAMPLE);
  const addOrder = (o: Pick<Order, "to" | "from" | "drop" | "item">) =>
    setOrders((l) => [{ ...o, id: String(1001 + l.length), daysAgo: 0, step: 0 }, ...l]);
  const sendReceipt = (id: string, receipt: string) =>
    setOrders((l) => l.map((o) => (o.id === id ? { ...o, receipt, step: 2 } : o)));
  return { orders, addOrder, sendReceipt };
}

const Ctx = createContext<ReturnType<typeof useData> | null>(null);
export function CustomerProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useData()}>{children}</Ctx.Provider>;
}
export function useCustomer() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCustomer must be used inside CustomerProvider");
  return v;
}