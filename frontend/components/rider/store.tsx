"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import summeryApi from "../../common/summeryApi.js";
import Axios from "../../utils/Axios.js";

export type Job = { id: string; to: string; phone: string; from: string; drop: string; item: string;
  step: number; daysAgo: number }; // step: 0 assigned, 1 accepted, 2 picked up, 3 delivered

const api = summeryApi as any;
// accepts a plain array, or one wrapped like { success, orders: [...] }
const toList = (body: any): any[] =>
  Array.isArray(body) ? body : (Object.values(body ?? {}).find(Array.isArray) as any[]) ?? [];

const toJob = (o: any): Job => ({
  id: o.orderId,
  to: o.recipientFullname,
  phone: o.contactPhone,
  from: o.pickupAddress,
  drop: o.dropoffAddress,
  item: o.itemDescription,
  step: o.orderStatus === "delivered" ? 3 : o.orderStatus === "picked_up" ? 2 : o.acceptedAt ? 1 : 0,
  daysAgo: Math.max(0, Math.floor((Date.now() - new Date(o.deliveredAt ?? o.createdAt).getTime()) / 86_400_000)),
});

function useData() {
  const [active, setActive] = useState<Job[]>([]);
  const [history, setHistory] = useState<Job[]>([]);
  const [stats, setStats] = useState<Record<string, number>>();
  const [online, setOnlineState] = useState(false);
  const [range, setRange] = useState("30d");
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    const failed: string[] = [];
    // each request is separate, so one failure doesn't block the others
    const load = async (url: string, save: (data: any) => void) => {
      try {
        save((await Axios.get(url)).data);
      } catch (err: any) {
        failed.push(`${url}: ${err.response?.status ?? "no response"} ${err.response?.data?.message ?? ""}`);
      }
    };

    await Promise.all([
      load(api.getNewOrder.url, (d) => setActive(toList(d).map(toJob))),
      load(api.orderStatus.url, (d) => setStats(d.data ?? d)),
      // these two need extra backend routes; skipped until you add them to summeryApi
      api.deliveryHistory && load(`${api.deliveryHistory.url}?range=${range}`, (d) => setHistory(toList(d).map(toJob))),
      api.getAvailability && load(api.getAvailability.url, (d) => setOnlineState((d.status ?? d.data?.status) !== "offline")),
    ]);
    setError(failed.join(" | "));
  }, [range]);

  // check for new assignments every 15 seconds
  useEffect(() => {
    reload();
    const timer = setInterval(reload, 15000);
    return () => clearInterval(timer);
  }, [reload]);

  const change = async (request: () => Promise<unknown>) => {
    try {
      await request();
    } catch (err: any) {
      alert(err.response?.data?.message ?? "Something went wrong.");
    }
    await reload();
  };

  const advance = (id: string) => {
    const job = active.find((j) => j.id === id);
    if (!job) return;
    const endpoint = [api.acceptDelivery, api.pickupDelivery, api.deliveredOrder][job.step];
    return change(() => Axios.patch(endpoint.url.replace(":id", id)));
  };

  const setOnline = (value: boolean) => {
    if (!api.setAvailability) return alert("The availability endpoint isn’t set up yet.");
    return change(() => Axios.patch(api.setAvailability.url, { status: value ? "available" : "offline" }));
  };

  return { jobs: [...active, ...history], advance, online, setOnline, stats, range, setRange, error };
}

const Ctx = createContext<ReturnType<typeof useData> | null>(null);
export function BikerProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useData()}>{children}</Ctx.Provider>;
}
export function useBiker() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBiker must be used inside BikerProvider");
  return v;
}