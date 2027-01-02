"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import summeryApi from "../../common/summeryApi.js";
import Axios from "../../utils/Axios.js";

export type Order = { id: string; to: string; from: string; drop: string; item: string; daysAgo: number;
  step: number; fee?: string; rejected: boolean };

export const STEPS = ["Requested", "Priced", "Receipt sent", "Paid", "Accepted", "On the way", "Delivered"];

function getStep(o: any) {
  if (o.orderStatus === "delivered") return 6;
  if (o.orderStatus === "picked_up") return 5;
  if (o.orderStatus === "assigned") return o.acceptedAt ? 4 : 3;
  if (o.paymentStatus === "paid") return 3;
  if (o.paymentStatus === "pending") return 2;
  return o.deliveryFee ? 1 : 0;
}

export async function fetchOrders(range: string): Promise<Order[]> {
  const { data } = await Axios.get(summeryApi.userOrderHistory.url, { params: { range } });
  const list: any[] = Array.isArray(data) ? data : data.orders ?? data.data ?? [];
  return list
    .filter((o) => o.orderStatus !== "cancelled")
    .map((o) => ({
      id: o.orderId,
      to: o.recipientFullname,
      from: o.pickupAddress,
      drop: o.dropoffAddress,
      item: o.itemDescription,
      daysAgo: Math.max(0, Math.floor((Date.now() - new Date(o.createdAt).getTime()) / 86_400_000)),
      step: getStep(o),
      fee: o.deliveryFee ?? undefined,
      rejected: o.paymentStatus === "rejected",
    }));
}

function useData() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      setOrders(await fetchOrders("year"));
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Couldn’t load your orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  // check for price and status updates every 15 seconds
  useEffect(() => {
    reload();
    const timer = setInterval(reload, 15000);
    return () => clearInterval(timer);
  }, [reload]);

  const addOrder = async (body: object) => {
    await Axios.post(summeryApi.newOrder.url, body);
    await reload();
  };

  const sendReceipt = async (id: string, file: File) => {
    const form = new FormData();
    form.append("receipt", file);
    await Axios.post(summeryApi.orderPayment.url.replace(":id", id), form);
    await reload();
  };

  return { orders, loading, error, addOrder, sendReceipt };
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