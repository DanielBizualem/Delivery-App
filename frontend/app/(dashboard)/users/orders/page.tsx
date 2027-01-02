"use client";

import { useEffect, useState } from "react";
import OrderCard from "../../../../components/customer/OrderCard";
import { fetchOrders, useCustomer, type Order } from "../../../../components/customer/store";

const RANGES = [["7d", "Last 7 days"], ["30d", "Last 30 days"], ["90d", "Last 90 days"], ["year", "This year"]];

export default function ActivityPage() {
  const { orders } = useCustomer();
  const [range, setRange] = useState("7d");
  const [shown, setShown] = useState<Order[]>([]);
  const [error, setError] = useState("");

  // reload when the filter changes or the shared orders update
  useEffect(() => {
    let current = true;
    fetchOrders(range)
      .then((list) => { if (current) { setShown(list); setError(""); } })
      .catch(() => { if (current) setError("Couldn’t load your history."); });
    return () => { current = false; };
  }, [range, orders]);

  return (
    <div className="lg:mx-auto lg:max-w-4xl lg:py-4">
      <div className="mb-5 flex items-center justify-between gap-3 lg:mb-6">
        <h1 className="text-2xl font-extrabold">Activity</h1>
        <select aria-label="Date range" value={range} onChange={(e) => setRange(e.target.value)}
          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold focus:outline-2 focus:outline-[#143d2b]">
          {RANGES.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-3 lg:gap-4">
        {shown.map((o) => <OrderCard key={o.id} order={o} />)}
        {error && <p role="alert" className="text-red-600">{error}</p>}
        {!error && shown.length === 0 && <p className="text-slate-500">No orders in this period.</p>}
      </div>
    </div>
  );
}