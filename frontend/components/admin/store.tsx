"use client";

import { createContext, useCallback, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";
import summeryApi from "../../common/summeryApi.js";
import Axios from "../../utils/Axios.js";


export type Order = { id: string; to: string; from: string; drop: string; kg?: string; status: string;
  fee?: string; payment?: string; receiptUrl?: string; biker?: string; accepted: boolean; minutesAgo: number };
export type Biker = { id: string; name: string; phone: string; email: string; status: string; active: boolean };

export const read = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
};

// works with a plain array or a wrapped { success, data } response
export const unwrap = (body: any) => body?.data ?? body;
// accepts a plain array, or one wrapped like { success, orders: [...] }
const toList = (body: any): any[] =>
  Array.isArray(body) ? body : (Object.values(body ?? {}).find(Array.isArray) as any[]) ?? [];
export const message = (err: any) => err.response?.data?.message ?? "Something went wrong.";
export const url = (endpoint: { url: string }, id: string) => endpoint.url.replace(":id", id);

function useData() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [bikers, setBikers] = useState<Biker[]>([]);
  const [price, setPrice] = useState<{ km: string; kg: string }>();
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    const failed: string[] = [];

    // each request is separate, so one failure doesn't empty every page
    async function load(name: string, endpoint: { url: string }) {
      try {
        const { data } = await Axios.get(endpoint.url);
        return data;
      } catch (err: any) {
        const text = `${name} (${endpoint.url}): ${err.response?.status ?? "no response"} ${message(err)}`;
        console.error(text, err.response?.data);
        failed.push(text);
        return undefined;
      }
    }

    const [pending, active, riders, pricing] = await Promise.all([
      load("Orders", summeryApi.getOrders),
      load("Active orders", summeryApi.getOngoingOrders),
      load("Riders", summeryApi.getRiders),
      load("Pricing", summeryApi.getPricing),
    ]);

    const list: Biker[] = toList(riders).map((b: any) => ({
      id: b.bikerId, name: b.fullname, phone: b.phoneNumber, email: b.email,
      status: b.availabilityStatus, active: b.isActive,
    }));
    setBikers(list);
    setOrders([...toList(pending), ...toList(active)].map((o: any) => ({
      id: o.orderId, to: o.recipientFullname, from: o.pickupAddress, drop: o.dropoffAddress,
      kg: o.weightKg ?? undefined, status: o.orderStatus, fee: o.deliveryFee ?? undefined,
      payment: o.paymentStatus ?? undefined, receiptUrl: o.receiptUrl ?? undefined,
      biker: list.find((b) => b.id === o.bikerId)?.name, accepted: Boolean(o.acceptedAt),
      minutesAgo: Math.max(0, Math.floor((Date.now() - new Date(o.createdAt).getTime()) / 60000)),
    })));

    const p = pricing?.pricePerKm ? pricing : pricing?.data ?? pricing?.pricing;
    setPrice(p?.pricePerKm ? { km: p.pricePerKm, kg: p.pricePerKg } : undefined);
    setError(failed.join(" | "));
  }, []);

  useEffect(() => {
    reload();
    const timer = setInterval(reload, 15000);
    return () => clearInterval(timer);
  }, [reload]);

  // run a change, then refresh; returns the result, or undefined if it failed
  const run = async (request: () => Promise<any>) => {
    try {
      const res = await request();
      await reload();
      return res;
    } catch (err) {
      alert(message(err));
    }
  };

  return { orders, bikers, price, error, run };
}

const Ctx = createContext<ReturnType<typeof useData> | null>(null);
export function AdminProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useData()}>{children}</Ctx.Provider>;
}
export function useAdmin() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useAdmin must be used inside AdminProvider");
  return value;
}